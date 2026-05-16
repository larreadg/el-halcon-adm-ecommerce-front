import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';

import { Etiqueta } from '../../core/models/etiqueta.model';
import { EtiquetaService } from '../../core/services/etiqueta.service';

@Component({
  selector: 'app-etiquetas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ToolbarModule, TableModule, ButtonModule, DialogModule, InputTextModule],
  template: `
    <section class="surface-section border-round p-4 shadow-1">
      <p-toolbar styleClass="mb-4">
        <ng-template pTemplate="start">
          <div class="text-2xl font-semibold">Etiquetas</div>
        </ng-template>
        <ng-template pTemplate="end">
          <div class="flex align-items-center gap-2">
            <input pInputText type="text" placeholder="Buscar etiqueta..." (input)="dt.filterGlobal($any($event.target).value, 'contains')" />
            <button pButton type="button" label="Nueva etiqueta" icon="pi pi-plus" (click)="openCreateDialog()"></button>
          </div>
        </ng-template>
      </p-toolbar>

      <p-table
        #dt
        [value]="etiquetas()"
        [loading]="loading()"
        [tableStyle]="{ 'min-width': '40rem' }"
        [paginator]="true"
        [rows]="10"
        [rowsPerPageOptions]="[10, 25, 50]"
        [globalFilterFields]="['nombre']"
      >
        <ng-template pTemplate="header">
          <tr>
            <th>Nombre</th>
            <th>Última modificación</th>
            <th class="w-12rem">Acciones</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-etiqueta>
          <tr>
            <td>{{ etiqueta.nombre }}</td>
            <td>{{ (etiqueta.modificado_el || etiqueta.creado_el) | date: 'short' }}</td>
            <td>
              @if (isProtectedEtiqueta(etiqueta)) {
                <span class="text-500 text-sm font-medium">Protegida</span>
              } @else {
                <div class="flex gap-2">
                  <button pButton type="button" icon="pi pi-pencil" severity="secondary" [text]="true" (click)="openEditDialog(etiqueta)"></button>
                  <button pButton type="button" icon="pi pi-trash" severity="danger" [text]="true" (click)="confirmDelete(etiqueta)"></button>
                </div>
              }
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr>
            <td colspan="3" class="text-center py-5 text-600">No hay etiquetas cargadas.</td>
          </tr>
        </ng-template>
      </p-table>
    </section>

    <p-dialog
      [visible]="dialogVisible()"
      (visibleChange)="dialogVisible.set($event)"
      [modal]="true"
      [draggable]="false"
      [style]="{ width: '28rem' }"
      [header]="editingEtiquetaId() ? 'Editar etiqueta' : 'Nueva etiqueta'"
    >
      <form [formGroup]="etiquetaForm" (ngSubmit)="save()" class="flex flex-column gap-3 pt-2">
        <div class="flex flex-column gap-2">
          <label for="nombreEtiqueta" class="font-medium">Nombre</label>
          <input id="nombreEtiqueta" pInputText formControlName="nombre" />
          @if (showNameError()) {
            <small class="text-red-500">El nombre es obligatorio.</small>
          }
        </div>

        <div class="flex justify-content-end gap-2 pt-3">
          <button pButton type="button" label="Cancelar" severity="secondary" [text]="true" (click)="closeDialog()"></button>
          <button pButton type="submit" label="Guardar" [loading]="saving()"></button>
        </div>
      </form>
    </p-dialog>
  `,
})
export class EtiquetasComponent implements OnInit {
  private static readonly PROTECTED_NAMES = new Set(['destacados']);

  private readonly fb = inject(FormBuilder);
  private readonly etiquetaService = inject(EtiquetaService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  protected readonly etiquetas = signal<Etiqueta[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly dialogVisible = signal(false);
  protected readonly editingEtiquetaId = signal<number | null>(null);
  protected readonly etiquetaForm = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
  });

  ngOnInit(): void {
    this.loadEtiquetas();
  }

  protected openCreateDialog(): void {
    this.editingEtiquetaId.set(null);
    this.etiquetaForm.reset({ nombre: '' });
    this.dialogVisible.set(true);
  }

  protected openEditDialog(etiqueta: Etiqueta): void {
    if (this.isProtectedEtiqueta(etiqueta)) {
      this.showProtectedEtiquetaMessage();
      return;
    }

    this.editingEtiquetaId.set(etiqueta.id);
    this.etiquetaForm.reset({ nombre: etiqueta.nombre });
    this.dialogVisible.set(true);
  }

  protected closeDialog(): void {
    if (this.saving()) {
      return;
    }

    this.dialogVisible.set(false);
    this.editingEtiquetaId.set(null);
    this.etiquetaForm.reset({ nombre: '' });
  }

  protected save(): void {
    if (this.etiquetaForm.invalid) {
      this.etiquetaForm.markAllAsTouched();
      return;
    }

    const etiquetaEnEdicion = this.findEditingEtiqueta();
    if (etiquetaEnEdicion && this.isProtectedEtiqueta(etiquetaEnEdicion)) {
      this.showProtectedEtiquetaMessage();
      return;
    }

    const payload = {
      nombre: this.etiquetaForm.getRawValue().nombre.trim(),
    };

    this.saving.set(true);

    const editingEtiquetaId = this.editingEtiquetaId();
    const request$ = editingEtiquetaId
      ? this.etiquetaService.update(editingEtiquetaId, payload)
      : this.etiquetaService.create(payload);

    request$
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Operación exitosa',
            detail: editingEtiquetaId ? 'La etiqueta fue actualizada.' : 'La etiqueta fue creada.',
          });
          this.closeDialog();
          this.loadEtiquetas();
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No fue posible guardar la etiqueta.',
          });
        },
      });
  }

  protected confirmDelete(etiqueta: Etiqueta): void {
    if (this.isProtectedEtiqueta(etiqueta)) {
      this.showProtectedEtiquetaMessage();
      return;
    }

    this.confirmationService.confirm({
      header: 'Eliminar etiqueta',
      message: `Se eliminará la etiqueta "${etiqueta.nombre}".`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.etiquetaService.delete(etiqueta.id).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Eliminada',
              detail: 'La etiqueta fue eliminada.',
            });
            this.loadEtiquetas();
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'No fue posible eliminar la etiqueta.',
            });
          },
        });
      },
    });
  }

  protected showNameError(): boolean {
    const control = this.etiquetaForm.controls.nombre;
    return control.invalid && control.touched;
  }

  protected isProtectedEtiqueta(etiqueta: Etiqueta): boolean {
    return EtiquetasComponent.PROTECTED_NAMES.has(this.normalizeEtiquetaName(etiqueta.nombre));
  }

  private loadEtiquetas(): void {
    this.loading.set(true);
    this.etiquetaService
      .getAll()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (etiquetas) => {
          this.etiquetas.set(etiquetas);
        },
        error: () => {
          this.etiquetas.set([]);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No fue posible cargar las etiquetas.',
          });
        },
      });
  }

  private findEditingEtiqueta(): Etiqueta | undefined {
    const editingId = this.editingEtiquetaId();
    return this.etiquetas().find((etiqueta) => etiqueta.id === editingId);
  }

  private normalizeEtiquetaName(nombre: string): string {
    return nombre.trim().toLocaleLowerCase();
  }

  private showProtectedEtiquetaMessage(): void {
    this.messageService.add({
      severity: 'warn',
      summary: 'Etiqueta protegida',
      detail: 'La etiqueta "Destacados" no se puede editar ni eliminar.',
    });
  }
}
