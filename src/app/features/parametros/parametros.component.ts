import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TextareaModule } from 'primeng/textarea';
import { ToolbarModule } from 'primeng/toolbar';

import { Parametro } from '../../core/models/parametro.model';
import { ParametroService } from '../../core/services/parametro.service';

interface ParametroClave {
  clave: string;
  label: string;
  placeholder: string;
}

const PARAMETRO_CLAVES: ParametroClave[] = [
  { clave: 'nombre_tienda',    label: 'Nombre de la tienda',  placeholder: 'Ej: El Halcón Ferretería' },
  { clave: 'telefono',         label: 'Teléfono',             placeholder: 'Ej: 021 123 456' },
  { clave: 'whatsapp',         label: 'WhatsApp',             placeholder: 'Ej: 0981 123 456' },
  { clave: 'email',            label: 'Email',                placeholder: 'Ej: contacto@elhalcon.com.py' },
  { clave: 'direccion',        label: 'Dirección',            placeholder: 'Ej: Av. Mariscal López 1234, Asunción' },
  { clave: 'horario_atencion', label: 'Horario de atención',  placeholder: 'Ej: Lun–Vie 8:00–18:00, Sáb 8:00–12:00' },
  { clave: 'google_maps',      label: 'Google Maps',          placeholder: 'Pegar enlace de Google Maps...' },
  { clave: 'facebook',         label: 'Facebook',             placeholder: 'Ej: https://facebook.com/elhalcon' },
  { clave: 'instagram',        label: 'Instagram',            placeholder: 'Ej: https://instagram.com/elhalcon' },
  { clave: 'tiktok',           label: 'TikTok',               placeholder: 'Ej: https://tiktok.com/@elhalcon' },
];

@Component({
  selector: 'app-parametros',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ToolbarModule,
    TableModule,
    ButtonModule,
    DialogModule,
    SelectModule,
    TextareaModule,
  ],
  template: `
    <section class="surface-section border-round p-4 shadow-1">
      <p-toolbar class="mb-3">
        <ng-template pTemplate="start">
          <div class="text-2xl font-semibold">Parámetros</div>
        </ng-template>
        <ng-template pTemplate="end">
          <button
            pButton
            type="button"
            label="Agregar parámetro"
            icon="pi pi-plus"
            [disabled]="availableClaves().length === 0"
            (click)="openCreateDialog()"
          ></button>
        </ng-template>
      </p-toolbar>

      <p-table [value]="parametrosOrdenados()" [loading]="loading()" [tableStyle]="{ 'min-width': '40rem' }">
        <ng-template pTemplate="header">
          <tr>
            <th class="w-16rem">Parámetro</th>
            <th>Valor</th>
            <th class="w-8rem">Acciones</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-param>
          <tr>
            <td class="w-16rem">
              <div class="flex flex-column gap-1">
                <span class="font-medium">{{ labelFor(param.clave) }}</span>
                <code class="text-xs text-400">{{ param.clave }}</code>
              </div>
            </td>
            <td>
              <span class="valor-clamp">{{ param.valor || '—' }}</span>
            </td>
            <td class="w-8rem">
              <div class="flex gap-2">
                <button pButton type="button" icon="pi pi-pencil" severity="secondary" [text]="true" (click)="openEditDialog(param)"></button>
                <button pButton type="button" icon="pi pi-trash" severity="danger" [text]="true" (click)="confirmDelete(param)"></button>
              </div>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr>
            <td colspan="3" class="text-center py-5 text-600">No hay parámetros configurados.</td>
          </tr>
        </ng-template>
      </p-table>
    </section>

    <p-dialog
      [visible]="dialogVisible()"
      (visibleChange)="onDialogVisibleChange($event)"
      [modal]="true"
      [draggable]="false"
      [style]="{ width: '34rem' }"
      [header]="editingClave() ? labelFor(editingClave()!) : 'Agregar parámetro'"
    >
      <form [formGroup]="paramForm" (ngSubmit)="save()" class="flex flex-column gap-3 pt-2">
        @if (!editingClave()) {
          <div class="flex flex-column gap-2">
            <label for="claveSelect" class="font-medium">Parámetro</label>
            <p-select
              inputId="claveSelect"
              formControlName="clave"
              [options]="availableClaves()"
              optionLabel="label"
              optionValue="clave"
              placeholder="Seleccioná un parámetro"
              appendTo="body"
            ></p-select>
            @if (showFieldError('clave')) {
              <small class="text-red-500">Seleccioná un parámetro.</small>
            }
          </div>
        }

        <div class="flex flex-column gap-2">
          <label for="valorParam" class="font-medium">Valor</label>
          <textarea
            id="valorParam"
            pTextarea
            formControlName="valor"
            rows="3"
            class="valor-textarea"
            [placeholder]="currentPlaceholder()"
          ></textarea>
          @if (showFieldError('valor')) {
            <small class="text-red-500">El valor es obligatorio.</small>
          }
        </div>

        <div class="flex justify-content-end gap-2 pt-3">
          <button pButton type="button" label="Cancelar" severity="secondary" [text]="true" (click)="closeDialog()"></button>
          <button pButton type="submit" label="Guardar" [loading]="saving()"></button>
        </div>
      </form>
    </p-dialog>
  `,
  styles: [
    `
      .valor-clamp {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        word-break: break-all;
      }

      .valor-textarea {
        resize: vertical;
      }
    `,
  ],
})
export class ParametrosComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly parametroService = inject(ParametroService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  protected readonly CLAVES = PARAMETRO_CLAVES;

  protected readonly parametros = signal<Parametro[]>([]);
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly dialogVisible = signal(false);
  protected readonly editingClave = signal<string | null>(null);

  protected readonly paramForm = this.fb.group({
    clave: this.fb.nonNullable.control('', Validators.required),
    valor: this.fb.nonNullable.control('', Validators.required),
  });

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    this.loading.set(true);
    this.parametroService
      .getAll()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.parametros.set(data),
        error: () =>
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudieron cargar los parámetros.',
          }),
      });
  }

  protected availableClaves(): ParametroClave[] {
    const usadas = new Set(this.parametros().map((p) => p.clave));
    return PARAMETRO_CLAVES.filter((k) => !usadas.has(k.clave));
  }

  protected parametrosOrdenados(): Parametro[] {
    const order = PARAMETRO_CLAVES.map((k) => k.clave);
    return [...this.parametros()].sort((a, b) => order.indexOf(a.clave) - order.indexOf(b.clave));
  }

  protected labelFor(clave: string): string {
    return PARAMETRO_CLAVES.find((k) => k.clave === clave)?.label ?? clave;
  }

  protected currentPlaceholder(): string {
    const clave = this.editingClave() ?? this.paramForm.controls.clave.value;
    return PARAMETRO_CLAVES.find((k) => k.clave === clave)?.placeholder ?? '';
  }

  protected openCreateDialog(): void {
    this.editingClave.set(null);
    this.paramForm.reset({ clave: '', valor: '' });
    this.dialogVisible.set(true);
  }

  protected openEditDialog(param: Parametro): void {
    this.editingClave.set(param.clave);
    this.paramForm.reset({ clave: param.clave, valor: param.valor });
    this.dialogVisible.set(true);
  }

  protected onDialogVisibleChange(visible: boolean): void {
    if (!visible) this.closeDialog();
    else this.dialogVisible.set(true);
  }

  protected closeDialog(): void {
    if (this.saving()) return;
    this.dialogVisible.set(false);
    this.editingClave.set(null);
    this.paramForm.reset();
  }

  protected save(): void {
    if (this.paramForm.invalid) {
      this.paramForm.markAllAsTouched();
      return;
    }

    const { clave, valor } = this.paramForm.getRawValue();
    const editingClave     = this.editingClave();

    this.saving.set(true);

    const request$ = editingClave
      ? this.parametroService.update(editingClave, { valor })
      : this.parametroService.create({ clave, valor });

    request$.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Guardado',
          detail: editingClave ? 'Parámetro actualizado.' : 'Parámetro creado.',
        });
        this.closeDialog();
        this.cargar();
      },
      error: (err) => {
        const detail = (err?.error?.message as string) ?? 'No fue posible guardar el parámetro.';
        this.messageService.add({ severity: 'error', summary: 'Error', detail });
      },
    });
  }

  protected confirmDelete(param: Parametro): void {
    this.confirmationService.confirm({
      header: 'Eliminar parámetro',
      message: `Se eliminará "${this.labelFor(param.clave)}".`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.parametroService.delete(param.clave).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Eliminado', detail: 'Parámetro eliminado.' });
            this.parametros.update((list) => list.filter((p) => p.clave !== param.clave));
          },
          error: () =>
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'No fue posible eliminar el parámetro.',
            }),
        });
      },
    });
  }

  protected showFieldError(controlName: 'clave' | 'valor'): boolean {
    const control = this.paramForm.controls[controlName];
    return control.invalid && control.touched;
  }
}
