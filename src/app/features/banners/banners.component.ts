import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';
import { ToolbarModule } from 'primeng/toolbar';

import { environment } from '../../../environments/environment';
import { Banner, BannerPayload } from '../../core/models/banner.model';
import { BannerService } from '../../core/services/banner.service';

@Component({
  selector: 'app-banners',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ToolbarModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    DatePickerModule,
    TagModule,
  ],
  providers: [DatePipe],
  template: `
    <section class="surface-section border-round p-4 shadow-1">
      <p-toolbar class="mb-3">
        <ng-template pTemplate="start">
          <div class="text-2xl font-semibold">Banners</div>
        </ng-template>
        <ng-template pTemplate="end">
          <button pButton type="button" label="Nuevo banner" icon="pi pi-plus" (click)="openCreateDialog()"></button>
        </ng-template>
      </p-toolbar>

      <p-table [value]="banners()" [loading]="loading()" [tableStyle]="{ 'min-width': '52rem' }">
        <ng-template pTemplate="header">
          <tr>
            <th class="w-10rem">Imagen</th>
            <th>Nombre</th>
            <th class="w-16rem">Vigencia</th>
            <th class="w-7rem">Estado</th>
            <th class="w-8rem">Acciones</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-banner>
          <tr>
            <td>
              @if (banner.imagen) {
                <img [src]="imagenUrl(banner.imagen)" [alt]="banner.nombre" class="banner-thumb" />
              } @else {
                <div class="banner-thumb-placeholder">
                  <i class="pi pi-image text-300 text-2xl"></i>
                </div>
              }
            </td>
            <td>
              <div class="flex flex-column gap-1">
                <span class="font-medium">{{ banner.nombre }}</span>
                @if (banner.descripcion) {
                  <span class="text-sm text-500 descripcion-clamp">{{ banner.descripcion }}</span>
                }
              </div>
            </td>
            <td>
              <div class="flex flex-column gap-1 text-sm">
                <span><span class="text-500">Desde:</span> {{ banner.fecha_desde | date: 'dd/MM/yyyy' }}</span>
                <span><span class="text-500">Hasta:</span> {{ banner.fecha_hasta | date: 'dd/MM/yyyy' }}</span>
              </div>
            </td>
            <td>
              <p-tag
                [value]="estadoBanner(banner).label"
                [severity]="estadoBanner(banner).severity"
              ></p-tag>
            </td>
            <td>
              <div class="flex gap-2">
                <button pButton type="button" icon="pi pi-pencil" severity="secondary" [text]="true" (click)="openEditDialog(banner)"></button>
                <button pButton type="button" icon="pi pi-trash" severity="danger" [text]="true" (click)="confirmDelete(banner)"></button>
              </div>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr>
            <td colspan="5" class="text-center py-5 text-600">No hay banners cargados.</td>
          </tr>
        </ng-template>
      </p-table>
    </section>

    <p-dialog
      [visible]="dialogVisible()"
      (visibleChange)="onDialogVisibleChange($event)"
      [modal]="true"
      [draggable]="false"
      [style]="{ width: '42rem' }"
      [header]="editingBannerId() ? 'Editar banner' : 'Nuevo banner'"
    >
      <form [formGroup]="bannerForm" (ngSubmit)="save()" class="flex flex-column gap-3 pt-2">

        <div class="flex flex-column gap-2">
          <label for="nombreBanner" class="font-medium">Nombre</label>
          <input id="nombreBanner" pInputText formControlName="nombre" />
          @if (showFieldError('nombre')) {
            <small class="text-red-500">El nombre es obligatorio.</small>
          }
        </div>

        <div class="flex flex-column gap-2">
          <label for="descBanner" class="font-medium">
            Descripción <span class="text-400 font-normal">(opcional)</span>
          </label>
          <textarea id="descBanner" pTextarea formControlName="descripcion" rows="2" style="resize: vertical"></textarea>
        </div>

        <div class="flex flex-column gap-3">
          <div class="font-medium">
            Imagen
            <span class="text-400 font-normal text-sm"> · 1920 × 600 px · JPG, PNG o WEBP · máx. 5 MB</span>
          </div>

          @if (imagenPreview() && imagenFile()) {
            <div class="flex flex-column align-items-center gap-3">
              <img [src]="imagenPreview()!" alt="Preview" class="imagen-preview" />
              <div class="text-700 text-sm">{{ imagenFile()!.name }}</div>
              <div class="flex justify-content-center gap-2 flex-wrap">
                <button pButton type="button" label="Cambiar imagen" icon="pi pi-upload" severity="secondary" (click)="fileInput.click()"></button>
                <button pButton type="button" label="Cancelar" severity="secondary" [text]="true" (click)="cancelarSeleccionImagen(fileInput)"></button>
              </div>
            </div>
          } @else if (bannerEnEdicion()?.imagen) {
            <div class="flex flex-column align-items-center gap-3">
              <img [src]="imagenUrl(bannerEnEdicion()!.imagen!)" [alt]="bannerEnEdicion()!.nombre" class="imagen-preview" />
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
              <div class="text-600 text-sm">1920 × 600 px · JPG, PNG o WEBP · máx. 5 MB</div>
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

        <div class="flex flex-column gap-3">
          <div class="font-medium">
            Imagen móvil
            <span class="text-400 font-normal text-sm"> · 750 × 500 px · JPG, PNG o WEBP · máx. 5 MB</span>
          </div>

          @if (imagenMobilePreview() && imagenMobileFile()) {
            <div class="flex flex-column align-items-center gap-3">
              <img [src]="imagenMobilePreview()!" alt="Preview móvil" class="imagen-mobile-preview" />
              <div class="text-700 text-sm">{{ imagenMobileFile()!.name }}</div>
              <div class="flex justify-content-center gap-2 flex-wrap">
                <button pButton type="button" label="Cambiar imagen" icon="pi pi-upload" severity="secondary" (click)="fileInputMobile.click()"></button>
                <button pButton type="button" label="Cancelar" severity="secondary" [text]="true" (click)="cancelarSeleccionImagenMobile(fileInputMobile)"></button>
              </div>
            </div>
          } @else if (bannerEnEdicion()?.imagen_mobile) {
            <div class="flex flex-column align-items-center gap-3">
              <img [src]="imagenUrl(bannerEnEdicion()!.imagen_mobile!)" [alt]="bannerEnEdicion()!.nombre" class="imagen-mobile-preview" />
              <div class="flex justify-content-center gap-2 flex-wrap">
                <button pButton type="button" label="Cambiar imagen" icon="pi pi-upload" severity="secondary" (click)="fileInputMobile.click()"></button>
              </div>
            </div>
          } @else {
            <button type="button" class="upload-dropzone" (click)="fileInputMobile.click()">
              <i class="pi pi-upload text-3xl text-primary"></i>
              <div class="font-medium text-900">Seleccioná una imagen móvil</div>
              <div class="text-600 text-sm">750 × 500 px · JPG, PNG o WEBP · máx. 5 MB</div>
            </button>
          }

          <input
            #fileInputMobile
            type="file"
            hidden
            accept="image/jpeg,image/png,image/webp"
            (change)="onImagenMobileSelected($event, fileInputMobile)"
          />
        </div>

        <div class="flex gap-3">
          <div class="flex flex-column gap-2 flex-1">
            <label for="fechaDesde" class="font-medium">Desde</label>
            <p-datepicker
              inputId="fechaDesde"
              formControlName="fecha_desde"
              dateFormat="dd/mm/yy"
              [showIcon]="true"
              appendTo="body"
            ></p-datepicker>
            @if (showFieldError('fecha_desde')) {
              <small class="text-red-500">La fecha de inicio es obligatoria.</small>
            }
          </div>
          <div class="flex flex-column gap-2 flex-1">
            <label for="fechaHasta" class="font-medium">Hasta</label>
            <p-datepicker
              inputId="fechaHasta"
              formControlName="fecha_hasta"
              dateFormat="dd/mm/yy"
              [showIcon]="true"
              appendTo="body"
            ></p-datepicker>
            @if (showFieldError('fecha_hasta')) {
              <small class="text-red-500">La fecha de fin es obligatoria.</small>
            }
          </div>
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
      .banner-thumb {
        width: 120px;
        height: 34px;
        object-fit: cover;
        border-radius: 4px;
        display: block;
      }

      .banner-thumb-placeholder {
        width: 120px;
        height: 34px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--surface-100);
        border-radius: 4px;
      }

      .descripcion-clamp {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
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

      .imagen-preview {
        width: 100%;
        max-width: 400px;
        aspect-ratio: 7 / 2;
        object-fit: cover;
        border-radius: 6px;
        display: block;
      }

      .imagen-mobile-preview {
        width: 100%;
        max-width: 300px;
        aspect-ratio: 3 / 2;
        object-fit: cover;
        border-radius: 6px;
        display: block;
      }
    `,
  ],
})
export class BannersComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly bannerService = inject(BannerService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly apiUrl = environment.apiUrl.replace(/\/$/, '');

  protected readonly banners = signal<Banner[]>([]);
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly deletingImagen = signal(false);
  protected readonly dialogVisible = signal(false);
  protected readonly editingBannerId = signal<number | null>(null);
  protected readonly bannerEnEdicion = signal<Banner | null>(null);
  protected readonly imagenPreview = signal<string | null>(null);
  protected readonly imagenFile = signal<File | null>(null);
  protected readonly imagenMobilePreview = signal<string | null>(null);
  protected readonly imagenMobileFile = signal<File | null>(null);

  protected readonly bannerForm = this.fb.group({
    nombre:      ['', Validators.required],
    descripcion: [''],
    fecha_desde: [null as Date | null, Validators.required],
    fecha_hasta: [null as Date | null, Validators.required],
  });

  ngOnInit(): void {
    this.cargar();
  }

  ngOnDestroy(): void {
    this.limpiarImagenTemporal();
  }

  protected cargar(): void {
    this.loading.set(true);
    this.bannerService
      .getAll()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.banners.set(data),
        error: () =>
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los banners.' }),
      });
  }

  protected openCreateDialog(): void {
    this.editingBannerId.set(null);
    this.bannerEnEdicion.set(null);
    this.bannerForm.reset({ nombre: '', descripcion: '', fecha_desde: null, fecha_hasta: null });
    this.limpiarImagenTemporal();
    this.dialogVisible.set(true);
  }

  protected openEditDialog(banner: Banner): void {
    this.editingBannerId.set(banner.id);
    this.bannerEnEdicion.set(banner);
    this.bannerForm.reset({
      nombre:      banner.nombre,
      descripcion: banner.descripcion ?? '',
      fecha_desde: this.parseDate(banner.fecha_desde),
      fecha_hasta: this.parseDate(banner.fecha_hasta),
    });
    this.limpiarImagenTemporal();
    this.dialogVisible.set(true);
  }

  protected onDialogVisibleChange(visible: boolean): void {
    if (!visible) this.closeDialog();
    else this.dialogVisible.set(true);
  }

  protected closeDialog(): void {
    if (this.saving() || this.deletingImagen()) return;
    this.dialogVisible.set(false);
    this.editingBannerId.set(null);
    this.bannerEnEdicion.set(null);
    this.bannerForm.reset();
    this.limpiarImagenTemporal();
  }

  protected save(): void {
    if (this.bannerForm.invalid) {
      this.bannerForm.markAllAsTouched();
      return;
    }

    const isNew = !this.editingBannerId();
    if (isNew && !this.imagenFile()) {
      this.messageService.add({ severity: 'warn', summary: 'Imagen requerida', detail: 'Seleccioná la imagen de escritorio del banner (1920 × 600 px).' });
      return;
    }
    if (isNew && !this.imagenMobileFile()) {
      this.messageService.add({ severity: 'warn', summary: 'Imagen móvil requerida', detail: 'Seleccioná la imagen móvil del banner (750 × 500 px).' });
      return;
    }

    const raw = this.bannerForm.getRawValue();

    if (raw.fecha_hasta! < raw.fecha_desde!) {
      this.messageService.add({ severity: 'warn', summary: 'Fechas inválidas', detail: 'La fecha de fin debe ser igual o posterior a la fecha de inicio.' });
      return;
    }

    const payload: BannerPayload = {
      nombre:      (raw.nombre ?? '').trim(),
      descripcion: raw.descripcion?.trim() || null,
      fecha_desde: this.formatDate(raw.fecha_desde!),
      fecha_hasta: this.formatDate(raw.fecha_hasta!),
      imagen:        this.imagenFile(),
      imagen_mobile: this.imagenMobileFile(),
    };

    this.saving.set(true);
    const editingId = this.editingBannerId();
    const request$  = editingId ? this.bannerService.update(editingId, payload) : this.bannerService.create(payload);

    request$.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: (banner) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Guardado',
          detail: editingId ? 'Banner actualizado.' : 'Banner creado.',
        });
        this.actualizarListaLocal(banner, Boolean(editingId));
        this.closeDialog();
      },
      error: (err) => {
        const detail = (err?.error?.message as string) ?? 'No fue posible guardar el banner.';
        this.messageService.add({ severity: 'error', summary: 'Error', detail });
      },
    });
  }

  protected onImagenSelected(event: Event, input: HTMLInputElement): void {
    const file = input.files?.[0] ?? null;
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      this.messageService.add({ severity: 'warn', summary: 'Formato inválido', detail: 'Solo se permiten imágenes JPG, PNG o WEBP.' });
      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.messageService.add({ severity: 'warn', summary: 'Archivo demasiado grande', detail: 'La imagen no puede superar los 5 MB.' });
      input.value = '';
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img       = new Image();

    img.onload = () => {
      if (img.naturalWidth !== 1920 || img.naturalHeight !== 600) {
        URL.revokeObjectURL(objectUrl);
        this.messageService.add({
          severity: 'warn',
          summary:  'Dimensiones incorrectas',
          detail:   `La imagen debe ser de exactamente 1920 × 600 px. La seleccionada mide ${img.naturalWidth} × ${img.naturalHeight} px.`,
        });
        input.value = '';
        return;
      }

      this.limpiarImagenTemporal();
      this.imagenFile.set(file);
      this.imagenPreview.set(objectUrl);
      input.value = '';
    };

    img.onerror = () => URL.revokeObjectURL(objectUrl);
    img.src     = objectUrl;
  }

  protected cancelarSeleccionImagen(input: HTMLInputElement): void {
    input.value = '';
    const preview = this.imagenPreview();
    if (preview) URL.revokeObjectURL(preview);
    this.imagenPreview.set(null);
    this.imagenFile.set(null);
  }

  protected cancelarSeleccionImagenMobile(input: HTMLInputElement): void {
    input.value = '';
    const preview = this.imagenMobilePreview();
    if (preview) URL.revokeObjectURL(preview);
    this.imagenMobilePreview.set(null);
    this.imagenMobileFile.set(null);
  }

  protected onImagenMobileSelected(event: Event, input: HTMLInputElement): void {
    const file = input.files?.[0] ?? null;
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      this.messageService.add({ severity: 'warn', summary: 'Formato inválido', detail: 'Solo se permiten imágenes JPG, PNG o WEBP.' });
      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.messageService.add({ severity: 'warn', summary: 'Archivo demasiado grande', detail: 'La imagen no puede superar los 5 MB.' });
      input.value = '';
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img       = new Image();

    img.onload = () => {
      if (img.naturalWidth !== 750 || img.naturalHeight !== 500) {
        URL.revokeObjectURL(objectUrl);
        this.messageService.add({
          severity: 'warn',
          summary:  'Dimensiones incorrectas',
          detail:   `La imagen móvil debe ser de exactamente 750 × 500 px. La seleccionada mide ${img.naturalWidth} × ${img.naturalHeight} px.`,
        });
        input.value = '';
        return;
      }

      this.cancelarSeleccionImagenMobile(input);
      this.imagenMobileFile.set(file);
      this.imagenMobilePreview.set(objectUrl);
      input.value = '';
    };

    img.onerror = () => URL.revokeObjectURL(objectUrl);
    img.src     = objectUrl;
  }

  protected confirmDeleteImagen(): void {
    const banner = this.bannerEnEdicion();
    if (!banner?.imagen || this.deletingImagen()) return;

    this.confirmationService.confirm({
      header:                  'Eliminar imagen',
      message:                 '¿Eliminás la imagen de este banner?',
      icon:                    'pi pi-exclamation-triangle',
      acceptLabel:             'Eliminar',
      rejectLabel:             'Cancelar',
      acceptButtonStyleClass:  'p-button-danger',
      accept:                  () => this.deleteImagen(),
    });
  }

  protected confirmDelete(banner: Banner): void {
    this.confirmationService.confirm({
      header:                 'Eliminar banner',
      message:                `Se eliminará el banner "${banner.nombre}".`,
      icon:                   'pi pi-exclamation-triangle',
      acceptLabel:            'Eliminar',
      rejectLabel:            'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.bannerService.delete(banner.id).subscribe({
          next: () => {
            this.banners.update((list) => list.filter((b) => b.id !== banner.id));
            this.messageService.add({ severity: 'success', summary: 'Eliminado', detail: 'Banner eliminado.' });
          },
          error: () =>
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No fue posible eliminar el banner.' }),
        });
      },
    });
  }

  protected showFieldError(field: 'nombre' | 'fecha_desde' | 'fecha_hasta'): boolean {
    const control = this.bannerForm.controls[field];
    return control.invalid && control.touched;
  }

  protected estadoBanner(banner: Banner): { label: string; severity: 'success' | 'warn' | 'secondary' } {
    const hoy   = new Date().toISOString().slice(0, 10);
    if (hoy < banner.fecha_desde) return { label: 'Próximo',  severity: 'warn' };
    if (hoy > banner.fecha_hasta) return { label: 'Vencido',  severity: 'secondary' };
    return                               { label: 'Activo',   severity: 'success' };
  }

  protected imagenUrl(path: string): string {
    return `${this.apiUrl}/${path.replace(/^\/+/, '')}`;
  }

  private deleteImagen(): void {
    const id = this.editingBannerId();
    if (!id) return;

    this.deletingImagen.set(true);
    this.bannerService
      .deleteImagen(id)
      .pipe(finalize(() => this.deletingImagen.set(false)))
      .subscribe({
        next: (updated) => {
          this.actualizarBannerLocal(updated);
          this.messageService.add({ severity: 'success', summary: 'Imagen eliminada', detail: 'La imagen fue eliminada.' });
          this.limpiarImagenTemporal();
        },
        error: () =>
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No fue posible eliminar la imagen.' }),
      });
  }

  private actualizarListaLocal(banner: Banner, isEdit: boolean): void {
    if (isEdit) {
      this.actualizarBannerLocal(banner);
    } else {
      this.banners.update((list) => [...list, banner]);
    }
  }

  private actualizarBannerLocal(updated: Banner): void {
    this.banners.update((list) => list.map((b) => (b.id === updated.id ? updated : b)));
    this.bannerEnEdicion.set(updated);
  }

  private limpiarImagenTemporal(): void {
    const preview = this.imagenPreview();
    if (preview) URL.revokeObjectURL(preview);
    this.imagenPreview.set(null);
    this.imagenFile.set(null);

    const previewMobile = this.imagenMobilePreview();
    if (previewMobile) URL.revokeObjectURL(previewMobile);
    this.imagenMobilePreview.set(null);
    this.imagenMobileFile.set(null);
  }

  private formatDate(d: Date): string {
    const y   = d.getFullYear();
    const m   = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  private parseDate(s: string): Date {
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
}
