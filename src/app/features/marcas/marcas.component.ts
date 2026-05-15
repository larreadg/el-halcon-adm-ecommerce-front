import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';

import { environment } from '../../../environments/environment';
import { Marca } from '../../core/models/marca.model';
import { MarcaService } from '../../core/services/marca.service';

@Component({
  selector: 'app-marcas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ToolbarModule, TableModule, ButtonModule, DialogModule, InputTextModule],
  template: `
    <section class="surface-section border-round p-4 shadow-1">
      <p-toolbar styleClass="mb-4">
        <ng-template pTemplate="start">
          <div class="text-2xl font-semibold">Marcas</div>
        </ng-template>
        <ng-template pTemplate="end">
          <div class="flex align-items-center gap-2">
            <input pInputText type="text" placeholder="Buscar marca..." (input)="dt.filterGlobal($any($event.target).value, 'contains')" />
            <button pButton type="button" label="Nueva marca" icon="pi pi-plus" (click)="openCreateDialog()"></button>
          </div>
        </ng-template>
      </p-toolbar>

      <p-table
        #dt
        [value]="marcas()"
        [loading]="loading()"
        [tableStyle]="{ 'min-width': '48rem' }"
        [paginator]="true"
        [rows]="10"
        [rowsPerPageOptions]="[10, 25, 50]"
        [globalFilterFields]="['nombre']"
      >
        <ng-template pTemplate="header">
          <tr>
            <th class="w-6rem">Logo</th>
            <th>Nombre</th>
            <th>Última modificación</th>
            <th class="w-12rem">Acciones</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-marca>
          <tr>
            <td>
              @if (marca.imagen) {
                <img [src]="imagenUrl(marca.imagen)" [alt]="'Logo de ' + marca.nombre" class="tabla-logo" />
              } @else {
                <div class="tabla-logo-placeholder">
                  <i class="pi pi-image text-300 text-3xl"></i>
                </div>
              }
            </td>
            <td>{{ marca.nombre }}</td>
            <td>{{ (marca.modificado_el || marca.creado_el) | date: 'short' }}</td>
            <td>
              <div class="flex gap-2">
                <button pButton type="button" icon="pi pi-pencil" severity="secondary" [text]="true" (click)="openEditDialog(marca)"></button>
                <button pButton type="button" icon="pi pi-trash" severity="danger" [text]="true" (click)="confirmDelete(marca)"></button>
              </div>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr>
            <td colspan="4" class="text-center py-5 text-600">No hay marcas cargadas.</td>
          </tr>
        </ng-template>
      </p-table>
    </section>

    <p-dialog
      [visible]="dialogVisible()"
      (visibleChange)="onDialogVisibleChange($event)"
      [modal]="true"
      [draggable]="false"
      [style]="{ width: '28rem' }"
      [header]="editingMarcaId() ? 'Editar marca' : 'Nueva marca'"
    >
      <form [formGroup]="marcaForm" (ngSubmit)="save()" class="flex flex-column gap-3 pt-2">
        <div class="flex flex-column gap-2">
          <label for="nombreMarca" class="font-medium">Nombre</label>
          <input id="nombreMarca" pInputText formControlName="nombre" />
          @if (showNameError()) {
            <small class="text-red-500">El nombre es obligatorio.</small>
          }
        </div>

        <div class="flex flex-column gap-3">
          <div class="font-medium">Imagen</div>

          @if (imagenPreview() && imagenFile()) {
            <div class="flex flex-column align-items-center gap-3 imagen-preview-shell">
              <img [src]="imagenPreview()!" alt="Preview de imagen seleccionada" class="imagen-actual" />
              <div class="text-700 text-sm">{{ imagenFile()!.name }}</div>
              <div class="flex justify-content-center gap-2 flex-wrap">
                <button pButton type="button" label="Cambiar imagen" icon="pi pi-upload" severity="secondary" (click)="fileInput.click()"></button>
                <button pButton type="button" label="Cancelar" severity="secondary" [text]="true" (click)="cancelarSeleccionImagen(fileInput)"></button>
              </div>
            </div>
          } @else if (marcaEnEdicion()?.imagen) {
            <div class="flex flex-column align-items-center gap-3">
              <img [src]="imagenUrl(marcaEnEdicion()!.imagen!)" [alt]="'Imagen de ' + marcaEnEdicion()!.nombre" class="imagen-actual" />
              <div class="flex justify-content-center gap-2 flex-wrap">
                <button pButton type="button" label="Cambiar imagen" icon="pi pi-upload" severity="secondary" (click)="fileInput.click()"></button>
                <button
                  pButton
                  type="button"
                  label="Eliminar imagen"
                  icon="pi pi-trash"
                  severity="danger"
                  [text]="true"
                  [loading]="deletingImagen()"
                  [disabled]="deletingImagen() || saving()"
                  (click)="confirmDeleteImagen()"
                ></button>
              </div>
            </div>
          } @else {
            <button type="button" class="upload-dropzone" (click)="fileInput.click()">
              <i class="pi pi-upload text-3xl text-primary"></i>
              <div class="font-medium text-900">Seleccioná una imagen</div>
              <div class="text-600 text-sm">JPG, PNG o WEBP · máx. 2 MB</div>
            </button>
          }

          <input
            #fileInput
            type="file"
            hidden
            accept="image/jpeg,image/png,image/webp"
            (change)="onImagenSelected($event, fileInput)"
          />
        </div>

        <div class="flex justify-content-end gap-2 pt-3">
          <button pButton type="button" label="Cancelar" severity="secondary" [text]="true" (click)="closeDialog()"></button>
          <button pButton type="submit" label="Guardar" [loading]="saving()" [disabled]="deletingImagen()"></button>
        </div>
      </form>
    </p-dialog>
  `,
  styles: [
    `
      .tabla-logo {
        width: 48px;
        height: 48px;
        object-fit: contain;
        border-radius: 4px;
        display: block;
      }

      .tabla-logo-placeholder {
        width: 48px;
        height: 48px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .upload-dropzone {
        display: flex;
        width: 100%;
        flex-direction: column;
        align-items: center;
        gap: 0.65rem;
        border: 2px dashed var(--p-primary-color);
        border-radius: 8px;
        padding: 1.5rem;
        cursor: pointer;
        background: transparent;
      }

      .imagen-actual {
        max-width: 160px;
        max-height: 120px;
        object-fit: contain;
        border-radius: 4px;
        display: block;
      }

      .imagen-preview-shell {
        transition: opacity 0.2s ease;
      }
    `,
  ],
})
export class MarcasComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly marcaService = inject(MarcaService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly apiUrl = environment.apiUrl.replace(/\/$/, '');

  protected readonly marcas = signal<Marca[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly dialogVisible = signal(false);
  protected readonly editingMarcaId = signal<number | null>(null);
  protected readonly imagenPreview = signal<string | null>(null);
  protected readonly imagenFile = signal<File | null>(null);
  protected readonly deletingImagen = signal(false);
  protected readonly marcaEnEdicion = signal<Marca | null>(null);
  protected readonly marcaForm = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
  });

  ngOnInit(): void {
    this.loadMarcas();
  }

  ngOnDestroy(): void {
    this.limpiarImagenTemporal();
  }

  protected openCreateDialog(): void {
    this.editingMarcaId.set(null);
    this.marcaEnEdicion.set(null);
    this.marcaForm.reset({ nombre: '' });
    this.limpiarImagenTemporal();
    this.dialogVisible.set(true);
  }

  protected openEditDialog(marca: Marca): void {
    this.editingMarcaId.set(marca.id);
    this.marcaEnEdicion.set(marca);
    this.marcaForm.reset({ nombre: marca.nombre });
    this.limpiarImagenTemporal();
    this.dialogVisible.set(true);
  }

  protected onDialogVisibleChange(visible: boolean): void {
    if (!visible) {
      this.closeDialog();
      return;
    }

    this.dialogVisible.set(true);
  }

  protected closeDialog(): void {
    if (this.saving() || this.deletingImagen()) {
      return;
    }

    this.dialogVisible.set(false);
    this.editingMarcaId.set(null);
    this.marcaEnEdicion.set(null);
    this.marcaForm.reset({ nombre: '' });
    this.limpiarImagenTemporal();
  }

  protected save(): void {
    if (this.marcaForm.invalid) {
      this.marcaForm.markAllAsTouched();
      return;
    }

    const payload = {
      nombre: this.marcaForm.getRawValue().nombre.trim(),
      imagen: this.imagenFile(),
    };

    this.saving.set(true);

    const editingMarcaId = this.editingMarcaId();
    const request$ = editingMarcaId ? this.marcaService.update(editingMarcaId, payload) : this.marcaService.create(payload);

    request$
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (marca) => {
          this.messageService.add({
            severity: 'success',
            summary: 'Operación exitosa',
            detail: editingMarcaId ? 'La marca fue actualizada.' : 'La marca fue creada.',
          });
          this.actualizarListaLuegoDeGuardar(marca, Boolean(editingMarcaId));
          this.closeDialog();
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No fue posible guardar la marca.',
          });
        },
      });
  }

  protected onImagenSelected(event: Event, input: HTMLInputElement): void {
    const file = input.files?.[0] ?? null;

    if (!file) {
      return;
    }

    const tiposValidos = ['image/jpeg', 'image/png', 'image/webp'];
    const tamanoMaximo = 2 * 1024 * 1024;

    if (!tiposValidos.includes(file.type)) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Formato inválido',
        detail: 'Solo se permiten imágenes JPG, PNG o WEBP.',
      });
      this.cancelarSeleccionImagen(input);
      return;
    }

    if (file.size > tamanoMaximo) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Archivo demasiado grande',
        detail: 'La imagen no puede superar los 2 MB.',
      });
      this.cancelarSeleccionImagen(input);
      return;
    }

    this.limpiarImagenTemporal();
    this.imagenFile.set(file);
    this.imagenPreview.set(URL.createObjectURL(file));
    input.value = '';
  }

  protected cancelarSeleccionImagen(input?: HTMLInputElement): void {
    if (input) {
      input.value = '';
    }

    this.limpiarImagenTemporal();
  }

  protected confirmDeleteImagen(): void {
    const marca = this.marcaEnEdicion();

    if (!marca?.imagen || this.deletingImagen()) {
      return;
    }

    this.confirmationService.confirm({
      header: 'Eliminar imagen',
      message: '¿Eliminás la imagen de esta marca?',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => this.deleteImagen(),
    });
  }

  protected confirmDelete(marca: Marca): void {
    this.confirmationService.confirm({
      header: 'Eliminar marca',
      message: `Se eliminará la marca "${marca.nombre}".`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.marcaService.delete(marca.id).subscribe({
          next: () => {
            this.marcas.update((marcas) => marcas.filter((item) => item.id !== marca.id));
            this.messageService.add({
              severity: 'success',
              summary: 'Eliminada',
              detail: 'La marca fue eliminada.',
            });
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'No fue posible eliminar la marca.',
            });
          },
        });
      },
    });
  }

  protected showNameError(): boolean {
    const control = this.marcaForm.controls.nombre;
    return control.invalid && control.touched;
  }

  protected imagenUrl(path: string): string {
    return `${this.apiUrl}/${path.replace(/^\/+/, '')}`;
  }

  private deleteImagen(): void {
    const id = this.editingMarcaId();

    if (!id) {
      return;
    }

    this.deletingImagen.set(true);
    this.marcaService
      .deleteImagen(id)
      .pipe(finalize(() => this.deletingImagen.set(false)))
      .subscribe({
        next: (marcaActualizada) => {
          this.actualizarMarcaLocal(marcaActualizada);
          this.messageService.add({
            severity: 'success',
            summary: 'Imagen eliminada',
            detail: 'La imagen fue eliminada.',
          });
          this.limpiarImagenTemporal();
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No fue posible eliminar la imagen.',
          });
        },
      });
  }

  private actualizarListaLuegoDeGuardar(marca: Marca, isEdit: boolean): void {
    if (isEdit) {
      this.actualizarMarcaLocal(marca);
      return;
    }

    this.marcas.update((marcas) => [...marcas, marca].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')));
  }

  private actualizarMarcaLocal(marcaActualizada: Marca): void {
    this.marcas.update((marcas) => marcas.map((marca) => (marca.id === marcaActualizada.id ? marcaActualizada : marca)));
    this.marcaEnEdicion.set(marcaActualizada);
  }

  private limpiarImagenTemporal(): void {
    const preview = this.imagenPreview();

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    this.imagenPreview.set(null);
    this.imagenFile.set(null);
  }

  private loadMarcas(): void {
    this.loading.set(true);
    this.marcaService
      .getAll()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (marcas) => {
          this.marcas.set(marcas);
        },
        error: () => {
          this.marcas.set([]);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No fue posible cargar las marcas.',
          });
        },
      });
  }
}
