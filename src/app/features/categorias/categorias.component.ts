import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';

import { Categoria } from '../../core/models/categoria.model';
import { CategoriaService } from '../../core/services/categoria.service';

type CategoriaOption = { id: number | null; nombre: string };

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ToolbarModule, TableModule, ButtonModule, DialogModule, InputTextModule, SelectModule],
  template: `
    <section class="surface-section border-round p-4 shadow-1">
      <p-toolbar styleClass="mb-4">
        <ng-template pTemplate="start">
          <div class="text-2xl font-semibold">Categorías</div>
        </ng-template>
        <ng-template pTemplate="end">
          <div class="flex align-items-center gap-2">
            <input pInputText type="text" placeholder="Buscar categoría..." (input)="dt.filterGlobal($any($event.target).value, 'contains')" />
            <button pButton type="button" label="Nueva categoría" icon="pi pi-plus" (click)="openCreateDialog()"></button>
          </div>
        </ng-template>
      </p-toolbar>

      <p-table
        #dt
        [value]="categorias()"
        [loading]="loading()"
        [tableStyle]="{ 'min-width': '52rem' }"
        [paginator]="true"
        [rows]="10"
        [rowsPerPageOptions]="[10, 25, 50]"
        [globalFilterFields]="['nombre', 'padre_nombre']"
      >
        <ng-template pTemplate="header">
          <tr>
            <th>Nombre</th>
            <th>Categoría padre</th>
            <th>Última modificación</th>
            <th class="w-12rem">Acciones</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-categoria>
          <tr>
            <td>{{ categoria.nombre }}</td>
            <td>{{ categoria.padre_nombre ?? '—' }}</td>
            <td>{{ (categoria.modificado_el || categoria.creado_el) | date: 'short' }}</td>
            <td>
              <div class="flex gap-2">
                <button pButton type="button" icon="pi pi-pencil" severity="secondary" [text]="true" (click)="openEditDialog(categoria)"></button>
                <button pButton type="button" icon="pi pi-trash" severity="danger" [text]="true" (click)="confirmDelete(categoria)"></button>
              </div>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr>
            <td colspan="4" class="text-center py-5 text-600">No hay categorías cargadas.</td>
          </tr>
        </ng-template>
      </p-table>
    </section>

    <p-dialog
      [visible]="dialogVisible()"
      (visibleChange)="onDialogVisibleChange($event)"
      [modal]="true"
      [draggable]="false"
      [style]="{ width: '30rem' }"
      [header]="editingCategoriaId() ? 'Editar categoría' : 'Nueva categoría'"
    >
      <form [formGroup]="categoriaForm" (ngSubmit)="save()" class="flex flex-column gap-3 pt-2">
        <div class="flex flex-column gap-2">
          <label for="nombreCategoria" class="font-medium">Nombre</label>
          <input id="nombreCategoria" pInputText formControlName="nombre" />
          @if (showNameError()) {
            <small class="text-red-500">El nombre es obligatorio.</small>
          }
        </div>

        <div class="flex flex-column gap-2">
          <label for="padreCategoria" class="font-medium">Categoría padre</label>
          <p-select
            inputId="padreCategoria"
            formControlName="padre_id"
            [options]="parentOptions()"
            optionLabel="nombre"
            optionValue="id"
            placeholder="Sin categoría padre"
            appendTo="body"
          ></p-select>
        </div>

        <div class="flex justify-content-end gap-2 pt-3">
          <button pButton type="button" label="Cancelar" severity="secondary" [text]="true" (click)="closeDialog()"></button>
          <button pButton type="submit" label="Guardar" [loading]="saving()"></button>
        </div>
      </form>
    </p-dialog>
  `,
})
export class CategoriasComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly categoriaService = inject(CategoriaService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly dialogVisible = signal(false);
  protected readonly editingCategoriaId = signal<number | null>(null);
  protected readonly categoriaForm = this.fb.group({
    nombre: this.fb.nonNullable.control('', Validators.required),
    padre_id: this.fb.control<number | null>(null),
  });
  protected readonly parentOptions = computed<CategoriaOption[]>(() => {
    const editingId = this.editingCategoriaId();
    const options = this.categorias()
      .filter((categoria) => categoria.id !== editingId)
      .map((categoria) => ({ id: categoria.id, nombre: categoria.nombre }));

    return [{ id: null, nombre: 'Sin categoría padre' }, ...options];
  });

  ngOnInit(): void {
    this.loadCategorias();
  }

  protected openCreateDialog(): void {
    this.editingCategoriaId.set(null);
    this.categoriaForm.reset({ nombre: '', padre_id: null });
    this.dialogVisible.set(true);
  }

  protected openEditDialog(categoria: Categoria): void {
    this.editingCategoriaId.set(categoria.id);
    this.categoriaForm.reset({
      nombre: categoria.nombre,
      padre_id: categoria.padre_id,
    });
    this.dialogVisible.set(true);
  }

  protected closeDialog(): void {
    if (this.saving()) {
      return;
    }

    this.dialogVisible.set(false);
    this.editingCategoriaId.set(null);
    this.categoriaForm.reset({ nombre: '', padre_id: null });
  }

  protected onDialogVisibleChange(visible: boolean): void {
    if (!visible) {
      this.closeDialog();
      return;
    }

    this.dialogVisible.set(true);
  }

  protected save(): void {
    if (this.categoriaForm.invalid) {
      this.categoriaForm.markAllAsTouched();
      return;
    }

    const value = this.categoriaForm.getRawValue();
    const payload = {
      nombre: value.nombre.trim(),
      padre_id: value.padre_id,
    };

    this.saving.set(true);

    const editingCategoriaId = this.editingCategoriaId();
    const request$ = editingCategoriaId
      ? this.categoriaService.update(editingCategoriaId, payload)
      : this.categoriaService.create(payload);

    request$
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Operación exitosa',
            detail: editingCategoriaId ? 'La categoría fue actualizada.' : 'La categoría fue creada.',
          });
          this.closeDialog();
          this.loadCategorias();
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No fue posible guardar la categoría.',
          });
        },
      });
  }

  protected confirmDelete(categoria: Categoria): void {
    this.confirmationService.confirm({
      header: 'Eliminar categoría',
      message: `Se eliminará la categoría "${categoria.nombre}".`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.categoriaService.delete(categoria.id).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Eliminada',
              detail: 'La categoría fue eliminada.',
            });
            this.loadCategorias();
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'No fue posible eliminar la categoría.',
            });
          },
        });
      },
    });
  }

  protected showNameError(): boolean {
    const control = this.categoriaForm.controls.nombre;
    return control.invalid && control.touched;
  }

  private loadCategorias(): void {
    this.loading.set(true);
    this.categoriaService
      .getAll()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (categorias) => {
          this.categorias.set(categorias);
        },
        error: () => {
          this.categorias.set([]);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No fue posible cargar las categorías.',
          });
        },
      });
  }
}
