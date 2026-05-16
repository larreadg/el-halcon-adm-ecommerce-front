import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize, forkJoin } from 'rxjs';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToolbarModule } from 'primeng/toolbar';

import { Descuento, DescuentoPayload } from '../../core/models/descuento.model';
import { Categoria } from '../../core/models/categoria.model';
import { Etiqueta } from '../../core/models/etiqueta.model';
import { Marca } from '../../core/models/marca.model';
import { Producto } from '../../core/models/producto.model';
import { CategoriaService } from '../../core/services/categoria.service';
import { DescuentoService } from '../../core/services/descuento.service';
import { EtiquetaService } from '../../core/services/etiqueta.service';
import { MarcaService } from '../../core/services/marca.service';
import { ProductoService } from '../../core/services/producto.service';

type DestinoTipo = 'producto' | 'marca' | 'etiqueta' | 'categoria';

@Component({
  selector: 'app-descuentos',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ToolbarModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    InputNumberModule,
    SelectModule,
    TagModule,
  ],
  template: `
    <section class="surface-section border-round p-4 shadow-1">
      <p-toolbar styleClass="mb-4">
        <ng-template pTemplate="start">
          <div class="text-2xl font-semibold">Descuentos</div>
        </ng-template>
        <ng-template pTemplate="end">
          <div class="flex align-items-center gap-2">
            <input pInputText type="text" placeholder="Buscar descuento..." (input)="dt.filterGlobal($any($event.target).value, 'contains')" />
            <button pButton type="button" label="Nuevo descuento" icon="pi pi-plus" (click)="openCreateDialog()"></button>
          </div>
        </ng-template>
      </p-toolbar>

      <p-table
        #dt
        [value]="descuentos()"
        [loading]="loading()"
        [tableStyle]="{ 'min-width': '72rem' }"
        [paginator]="true"
        [rows]="10"
        [rowsPerPageOptions]="[10, 25, 50]"
        [globalFilterFields]="['nombre']"
      >
        <ng-template pTemplate="header">
          <tr>
            <th>Nombre</th>
            <th>Destino</th>
            <th>Porcentaje</th>
            <th>Vigencia</th>
            <th>Estado</th>
            <th class="w-12rem">Acciones</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-descuento>
          <tr>
            <td>{{ descuento.nombre }}</td>
            <td>{{ destinoLabel(descuento) }}</td>
            <td>{{ porcentajeLabel(descuento.porcentaje) }}</td>
            <td>{{ vigenciaLabel(descuento) }}</td>
            <td>
              <p-tag [value]="estadoDescuento(descuento).label" [severity]="estadoDescuento(descuento).severity"></p-tag>
            </td>
            <td>
              <div class="flex gap-2">
                <button pButton type="button" icon="pi pi-pencil" severity="secondary" [text]="true" (click)="openEditDialog(descuento)"></button>
                <button pButton type="button" icon="pi pi-trash" severity="danger" [text]="true" (click)="confirmDelete(descuento)"></button>
              </div>
            </td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr>
            <td colspan="6" class="text-center py-5 text-600">No hay descuentos cargados.</td>
          </tr>
        </ng-template>
      </p-table>
    </section>

    <p-dialog
      [visible]="dialogVisible()"
      (visibleChange)="onDialogVisibleChange($event)"
      [modal]="true"
      [draggable]="false"
      [style]="{ width: '50rem' }"
      [header]="editingDescuentoId() ? 'Editar descuento' : 'Nuevo descuento'"
    >
      <form [formGroup]="descuentoForm" (ngSubmit)="save()" class="pt-2">
        <div class="grid">
          <div class="col-12 md:col-6">
            <div class="flex flex-column gap-2">
              <label for="nombreDescuento" class="font-medium">Nombre</label>
              <input id="nombreDescuento" pInputText formControlName="nombre" />
              @if (showFieldError('nombre')) {
                <small class="text-red-500">El nombre es obligatorio.</small>
              }
            </div>
          </div>

          <div class="col-12 md:col-6">
            <div class="flex flex-column gap-2">
              <label for="porcentajeDescuento" class="font-medium">Porcentaje</label>
              <p-inputNumber
                inputId="porcentajeDescuento"
                formControlName="porcentaje"
                mode="decimal"
                [min]="0.01"
                [max]="100"
                [maxFractionDigits]="2"
                suffix=" %"
              ></p-inputNumber>
              @if (showFieldError('porcentaje')) {
                <small class="text-red-500">Ingresá un porcentaje entre 0.01 y 100.</small>
              }
            </div>
          </div>

          <div class="col-12 md:col-6">
            <div class="flex flex-column gap-2">
              <label for="fechaDesdeDescuento" class="font-medium">Fecha desde</label>
              <input id="fechaDesdeDescuento" type="date" pInputText formControlName="fecha_desde" />
              @if (showFieldError('fecha_desde')) {
                <small class="text-red-500">La fecha desde es obligatoria.</small>
              }
            </div>
          </div>

          <div class="col-12 md:col-6">
            <div class="flex flex-column gap-2">
              <label for="fechaHastaDescuento" class="font-medium">Fecha hasta</label>
              <input id="fechaHastaDescuento" type="date" pInputText formControlName="fecha_hasta" />
              @if (showFieldError('fecha_hasta')) {
                <small class="text-red-500">La fecha hasta es obligatoria.</small>
              }
            </div>
          </div>

          <div class="col-12">
            <div class="flex flex-column gap-2">
              <label for="tipoDestinoDescuento" class="font-medium">Tipo de destino</label>
              <p-select
                inputId="tipoDestinoDescuento"
                [options]="tipoOptions"
                formControlName="tipo"
                optionLabel="label"
                optionValue="value"
                placeholder="Seleccioná..."
                appendTo="body"
                (onChange)="onTipoChange()"
              ></p-select>
            </div>
          </div>

          <div class="col-12">
            <div class="flex flex-column gap-2">
              <label for="destinoDescuento" class="font-medium">Destino</label>
              <p-select
                inputId="destinoDescuento"
                [options]="destinoOptions()"
                formControlName="destino_id"
                optionLabel="nombre"
                optionValue="id"
                placeholder="Seleccioná..."
                appendTo="body"
              ></p-select>
              @if (showFieldError('destino_id')) {
                <small class="text-red-500">Seleccioná un destino.</small>
              }
            </div>
          </div>
        </div>

        <div class="flex justify-content-end gap-2 pt-3">
          <button pButton type="button" label="Cancelar" severity="secondary" [text]="true" (click)="closeDialog()"></button>
          <button pButton type="submit" label="Guardar" [loading]="saving()"></button>
        </div>
      </form>
    </p-dialog>
  `,
})
export class DescuentosComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly descuentoService = inject(DescuentoService);
  private readonly productoService = inject(ProductoService);
  private readonly categoriaService = inject(CategoriaService);
  private readonly marcaService = inject(MarcaService);
  private readonly etiquetaService = inject(EtiquetaService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);

  protected readonly descuentos = signal<Descuento[]>([]);
  protected readonly productos = signal<Producto[]>([]);
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly marcas = signal<Marca[]>([]);
  protected readonly etiquetas = signal<Etiqueta[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly dialogVisible = signal(false);
  protected readonly editingDescuentoId = signal<number | null>(null);
  protected readonly tipoOptions = [
    { label: 'Producto', value: 'producto' },
    { label: 'Marca', value: 'marca' },
    { label: 'Etiqueta', value: 'etiqueta' },
    { label: 'Categoría', value: 'categoria' },
  ] satisfies Array<{ label: string; value: DestinoTipo }>;
  protected readonly descuentoForm = this.fb.group({
    nombre: this.fb.nonNullable.control('', Validators.required),
    porcentaje: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01), Validators.max(100)]),
    fecha_desde: this.fb.nonNullable.control('', Validators.required),
    fecha_hasta: this.fb.nonNullable.control('', Validators.required),
    tipo: this.fb.nonNullable.control<DestinoTipo>('producto', Validators.required),
    destino_id: this.fb.control<number | null>(null, Validators.required),
  });

  ngOnInit(): void {
    this.loadData();
  }

  protected openCreateDialog(): void {
    this.editingDescuentoId.set(null);
    this.descuentoForm.reset({
      nombre: '',
      porcentaje: null,
      fecha_desde: '',
      fecha_hasta: '',
      tipo: 'producto',
      destino_id: null,
    });
    this.dialogVisible.set(true);
  }

  protected openEditDialog(descuento: Descuento): void {
    const tipo: DestinoTipo = descuento.producto_id
      ? 'producto'
      : descuento.marca_id
        ? 'marca'
        : descuento.etiqueta_id
          ? 'etiqueta'
          : 'categoria';
    const destino_id = descuento.producto_id ?? descuento.marca_id ?? descuento.etiqueta_id ?? descuento.categoria_id ?? null;

    this.editingDescuentoId.set(descuento.id);
    this.descuentoForm.reset({
      nombre: descuento.nombre,
      porcentaje: descuento.porcentaje,
      fecha_desde: descuento.fecha_desde,
      fecha_hasta: descuento.fecha_hasta,
      tipo,
      destino_id,
    });
    this.dialogVisible.set(true);
  }

  protected onDialogVisibleChange(visible: boolean): void {
    if (!visible) {
      this.closeDialog();
      return;
    }

    this.dialogVisible.set(true);
  }

  protected onTipoChange(): void {
    this.descuentoForm.controls.destino_id.reset(null);
  }

  protected closeDialog(): void {
    if (this.saving()) {
      return;
    }

    this.dialogVisible.set(false);
    this.editingDescuentoId.set(null);
    this.descuentoForm.reset({
      nombre: '',
      porcentaje: null,
      fecha_desde: '',
      fecha_hasta: '',
      tipo: 'producto',
      destino_id: null,
    });
  }

  protected save(): void {
    if (this.descuentoForm.invalid) {
      this.descuentoForm.markAllAsTouched();
      return;
    }

    const value = this.descuentoForm.getRawValue();
    const payload: DescuentoPayload = {
      nombre: value.nombre.trim(),
      porcentaje: value.porcentaje ?? 0,
      fecha_desde: value.fecha_desde,
      fecha_hasta: value.fecha_hasta,
      producto_id: value.tipo === 'producto' ? value.destino_id ?? undefined : undefined,
      marca_id: value.tipo === 'marca' ? value.destino_id ?? undefined : undefined,
      etiqueta_id: value.tipo === 'etiqueta' ? value.destino_id ?? undefined : undefined,
      categoria_id: value.tipo === 'categoria' ? value.destino_id ?? undefined : undefined,
    };

    this.saving.set(true);

    const editingDescuentoId = this.editingDescuentoId();
    const request$ = editingDescuentoId
      ? this.descuentoService.update(editingDescuentoId, payload)
      : this.descuentoService.create(payload);

    request$
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (descuento) => {
          this.messageService.add({
            severity: 'success',
            summary: 'Operación exitosa',
            detail: editingDescuentoId ? 'El descuento fue actualizado.' : 'El descuento fue creado.',
          });
          this.actualizarListaLuegoDeGuardar(descuento, Boolean(editingDescuentoId));
          this.closeDialog();
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No fue posible guardar el descuento.',
          });
        },
      });
  }

  protected confirmDelete(descuento: Descuento): void {
    this.confirmationService.confirm({
      header: 'Eliminar descuento',
      message: `Se eliminará el descuento "${descuento.nombre}".`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.descuentoService.delete(descuento.id).subscribe({
          next: () => {
            this.descuentos.update((list) => list.filter((item) => item.id !== descuento.id));
            this.messageService.add({
              severity: 'success',
              summary: 'Eliminado',
              detail: 'El descuento fue eliminado.',
            });
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'No fue posible eliminar el descuento.',
            });
          },
        });
      },
    });
  }

  protected destinoOptions(): Array<{ id: number; nombre: string }> {
    const tipo = this.descuentoForm.controls.tipo.value;

    if (tipo === 'marca') {
      return this.marcas();
    }

    if (tipo === 'etiqueta') {
      return this.etiquetas();
    }

    if (tipo === 'categoria') {
      return this.categorias();
    }

    return this.productos();
  }

  protected destinoLabel(descuento: Descuento): string {
    if (descuento.producto_id !== null) {
      return `Producto: ${descuento.producto_nombre ?? '-'}`;
    }

    if (descuento.marca_id !== null) {
      return `Marca: ${descuento.marca_nombre ?? '-'}`;
    }

    if (descuento.categoria_id !== null) {
      return `Categoría: ${descuento.categoria_nombre ?? '-'}`;
    }

    return `Etiqueta: ${descuento.etiqueta_nombre ?? '-'}`;
  }

  protected porcentajeLabel(porcentaje: number): string {
    const valor = Number.isInteger(porcentaje) ? String(porcentaje) : porcentaje.toFixed(2).replace(/\.?0+$/, '');
    return `${valor}%`;
  }

  protected vigenciaLabel(descuento: Descuento): string {
    return `${this.fechaLabel(descuento.fecha_desde)} → ${this.fechaLabel(descuento.fecha_hasta)}`;
  }

  protected estadoDescuento(descuento: Descuento): {
    severity: 'success' | 'secondary' | 'danger';
    label: 'Activo' | 'Próximo' | 'Vencido';
  } {
    const hoy = new Date();
    const hoyLabel = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;

    if (descuento.fecha_desde > hoyLabel) {
      return { severity: 'secondary', label: 'Próximo' };
    }

    if (descuento.fecha_hasta < hoyLabel) {
      return { severity: 'danger', label: 'Vencido' };
    }

    return { severity: 'success', label: 'Activo' };
  }

  protected showFieldError(
    controlName: 'nombre' | 'porcentaje' | 'fecha_desde' | 'fecha_hasta' | 'destino_id'
  ): boolean {
    const control = this.descuentoForm.controls[controlName];
    return control.invalid && control.touched;
  }

  private fechaLabel(fecha: string): string {
    const [year, month, day] = fecha.split('-');
    return year && month && day ? `${day}/${month}/${year}` : fecha;
  }

  private actualizarListaLuegoDeGuardar(descuento: Descuento, isEdit: boolean): void {
    if (isEdit) {
      this.descuentos.update((list) => list.map((item) => (item.id === descuento.id ? descuento : item)));
      return;
    }

    this.descuentos.update((list) => [...list, descuento].sort((a, b) => b.fecha_desde.localeCompare(a.fecha_desde)));
  }

  private loadData(): void {
    this.loading.set(true);
    forkJoin({
      descuentos: this.descuentoService.getAll(),
      productos: this.productoService.getAll(),
      categorias: this.categoriaService.getAll(),
      marcas: this.marcaService.getAll(),
      etiquetas: this.etiquetaService.getAll(),
    })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ descuentos, productos, categorias, marcas, etiquetas }) => {
          this.descuentos.set(descuentos);
          this.productos.set(productos);
          this.categorias.set(categorias);
          this.marcas.set(marcas);
          this.etiquetas.set(etiquetas);
        },
        error: () => {
          this.descuentos.set([]);
          this.productos.set([]);
          this.categorias.set([]);
          this.marcas.set([]);
          this.etiquetas.set([]);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No fue posible cargar los descuentos.',
          });
        },
      });
  }
}
