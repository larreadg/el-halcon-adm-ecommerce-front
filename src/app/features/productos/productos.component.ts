import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, ViewChild, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize, forkJoin, Observable, of, switchMap } from 'rxjs';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectModule } from 'primeng/multiselect';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { Table, TableLazyLoadEvent, TableModule } from 'primeng/table';
import { TextareaModule } from 'primeng/textarea';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { TooltipModule } from 'primeng/tooltip';
import { ToolbarModule } from 'primeng/toolbar';

import { environment } from '../../../environments/environment';
import { Categoria } from '../../core/models/categoria.model';
import { Etiqueta } from '../../core/models/etiqueta.model';
import { Marca } from '../../core/models/marca.model';
import { Producto, ProductoImagen, ProductoPayload } from '../../core/models/producto.model';
import { CategoriaService } from '../../core/services/categoria.service';
import { EtiquetaService } from '../../core/services/etiqueta.service';
import { MarcaService } from '../../core/services/marca.service';
import { ProductoService } from '../../core/services/producto.service';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ToolbarModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    InputNumberModule,
    SelectModule,
    MultiSelectModule,
    TagModule,
    ToggleSwitchModule,
    TooltipModule,
  ],
  template: `
    <section class="surface-section border-round p-4 shadow-1">
      <p-toolbar styleClass="mb-3">
        <ng-template pTemplate="start">
          <div class="text-2xl font-semibold">Productos</div>
        </ng-template>
        <ng-template pTemplate="end">
          <button pButton type="button" label="Nuevo producto" icon="pi pi-plus" (click)="openCreateDialog()"></button>
        </ng-template>
      </p-toolbar>

      <div class="border-round border-1 border-200 surface-ground p-3 mb-3">
        <form [formGroup]="filterForm" (ngSubmit)="buscar()" class="grid align-items-end m-0">
          <div class="col-12 md:col-9">
            <div class="flex flex-column gap-1">
              <label class="text-sm text-600 font-medium">Nombre</label>
              <input pInputText formControlName="nombre" placeholder="Buscar por nombre..." />
            </div>
          </div>
          <div class="col-12 md:col-3">
            <div class="flex flex-column gap-1">
              <label class="text-sm text-600 font-medium">Código</label>
              <input pInputText formControlName="codigo" placeholder="Ej: 00123" />
            </div>
          </div>
          <div class="col-12 md:col-3">
            <div class="flex flex-column gap-1">
              <label class="text-sm text-600 font-medium">Descripción</label>
              <input pInputText formControlName="descripcion" placeholder="Buscar en descripción..." />
            </div>
          </div>
          <div class="col-12 md:col-3">
            <div class="flex flex-column gap-1">
              <label class="text-sm text-600 font-medium">Categoría</label>
              <p-select
                formControlName="categoria_id"
                [options]="categoriaFilterOptions()"
                optionLabel="nombre"
                optionValue="id"
                placeholder="Todas las categorías"
                appendTo="body"
              ></p-select>
            </div>
          </div>
          <div class="col-12 md:col-3">
            <div class="flex flex-column gap-1">
              <label class="text-sm text-600 font-medium">Marca</label>
              <p-select
                formControlName="marca_id"
                [options]="marcas()"
                optionLabel="nombre"
                optionValue="id"
                placeholder="Todas las marcas"
                [showClear]="true"
                appendTo="body"
              ></p-select>
            </div>
          </div>
          <div class="col-12 md:col-3">
            <div class="flex flex-column gap-1">
              <label class="text-sm text-600 font-medium">Etiquetas</label>
              <p-multiselect
                formControlName="etiquetas"
                [options]="etiquetas()"
                optionLabel="nombre"
                optionValue="id"
                placeholder="Todas las etiquetas"
                [showClear]="true"
                appendTo="body"
              ></p-multiselect>
            </div>
          </div>
          <div class="col-12 flex align-items-end justify-content-end gap-2">
            <button pButton type="button" label="Limpiar" icon="pi pi-filter-slash" severity="secondary" [text]="true" (click)="limpiarFiltros()"></button>
            <button pButton type="submit" label="Buscar" icon="pi pi-search"></button>
          </div>
        </form>
      </div>

      <p-table
        #dt
        [value]="productos()"
        [loading]="loading()"
        [tableStyle]="{ 'min-width': '108rem' }"
        [scrollable]="true"
        [lazy]="true"
        [paginator]="true"
        [rows]="10"
        [rowsPerPageOptions]="[10, 25, 50]"
        [totalRecords]="totalRecords()"
        (onLazyLoad)="onLazyLoad($event)"
      >
        <ng-template pTemplate="header">
          <tr>
            <th style="width: 10rem;">Acciones</th>
            <th style="width: 8rem;">Activo</th>
            <th style="width: 24rem;">Producto</th>
            <th style="width: 24rem;">Descripción</th>
            <th style="width: 14rem;">Precio</th>
            <th style="width: 12rem;">Categoría</th>
            <th style="width: 10rem;">Marca</th>
            <th style="width: 14rem;">Etiquetas</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-producto>
          <tr [class.producto-inactivo]="!producto.activo">
            <td style="width: 10rem;">
              <div class="flex gap-2">
                <button
                  pButton
                  type="button"
                  icon="pi pi-pencil"
                  severity="secondary"
                  [text]="true"
                  pTooltip="Editar producto"
                  tooltipPosition="top"
                  (click)="openEditDialog(producto)"
                ></button>
                <button
                  pButton
                  type="button"
                  icon="pi pi-trash"
                  severity="danger"
                  [text]="true"
                  pTooltip="Eliminar producto"
                  tooltipPosition="top"
                  (click)="confirmDelete(producto)"
                ></button>
              </div>
            </td>
            <td style="width: 8rem;">
              <p-toggleswitch
                [ngModel]="!!producto.activo"
                [disabled]="togglingId() === producto.id"
                (onChange)="toggleActivo(producto)"
                pTooltip="{{ producto.activo ? 'Desactivar' : 'Activar' }}"
                tooltipPosition="top"
              ></p-toggleswitch>
            </td>
            <td style="width: 24rem;">
              <div class="flex align-items-center gap-4">
                @if (producto.imagenes?.length) {
                  <img [src]="imagenUrl(producto.imagenes[0].imagen)" alt="" class="tabla-foto" />
                } @else {
                  <div class="tabla-foto-placeholder"><i class="pi pi-image text-300"></i></div>
                }
                <div class="flex flex-column gap-1 min-w-0">
                  <span class="desc-clamp">{{ producto.nombre }}</span>
                  @if (producto.codigo) {
                    <span class="text-sm text-400">{{ producto.codigo }}</span>
                  }
                </div>
              </div>
            </td>
            <td style="width: 24rem;"><span class="desc-clamp">{{ producto.descripcion || 'Sin descripción' }}</span></td>
            <td style="width: 14rem;">
              @if (producto.descuento > 0) {
                <span class="font-semibold text-green-500">{{ precioLabel(producto.precio_final) }}</span>
                <div class="flex align-items-center gap-2">
                  <span class="text-400 line-through text-sm">{{ precioLabel(producto.precio) }}</span>
                  <p-tag [value]="'-' + producto.descuento + '%'" severity="danger"></p-tag>
                </div>
              } @else {
                <span class="font-semibold">{{ precioLabel(producto.precio) }}</span>
              }
            </td>
            <td style="width: 12rem;">{{ producto.categoria_nombre }}</td>
            <td style="width: 10rem;">{{ producto.marca_nombre }}</td>
            <td style="width: 14rem;">
              @if (producto.etiquetas.length) {
                <div class="flex flex-wrap gap-2">
                  @for (etiqueta of producto.etiquetas; track etiqueta.id) {
                    <p-tag [value]="etiqueta.nombre" severity="secondary"></p-tag>
                  }
                </div>
              } @else {
                <span class="text-400">Sin etiquetas</span>
              }
            </td>
           
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr>
            <td colspan="8" class="text-center py-5 text-600">No hay productos que coincidan con los filtros.</td>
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
      [header]="editingProductoId() ? 'Editar producto' : 'Nuevo producto'"
    >
      <form [formGroup]="productoForm" (ngSubmit)="save()" class="flex flex-column gap-3 pt-2">
        <div class="grid">
          <div class="col-12 md:col-6">
            <div class="flex flex-column gap-2">
              <label for="nombreProducto" class="font-medium">Nombre</label>
              <input id="nombreProducto" pInputText formControlName="nombre" />
              @if (showFieldError('nombre')) {
                <small class="text-red-500">El nombre es obligatorio.</small>
              }
            </div>
          </div>

          <div class="col-12 md:col-6">
            <div class="flex flex-column gap-2">
              <label for="codigoProducto" class="font-medium">Código de referencia <span class="text-400 font-normal">(opcional)</span></label>
              <input id="codigoProducto" pInputText formControlName="codigo" placeholder="Ej: 00123" />
            </div>
          </div>

          <div class="col-12 md:col-6">
            <div class="flex flex-column gap-2">
              <label for="precioProducto" class="font-medium">Precio</label>
              <p-inputNumber
                inputId="precioProducto"
                formControlName="precio"
                mode="decimal"
                locale="es-PY"
                [useGrouping]="true"
                [min]="1"
                [minFractionDigits]="0"
                [maxFractionDigits]="0"
              ></p-inputNumber>
              @if (showFieldError('precio')) {
                <small class="text-red-500">Ingresá un precio mayor a cero.</small>
              }
            </div>
          </div>

          <div class="col-12">
            <div class="flex flex-column gap-2">
              <label for="descripcionProducto" class="font-medium">Descripción</label>
              <textarea id="descripcionProducto" pTextarea formControlName="descripcion" rows="4" class="descripcion-textarea"></textarea>
            </div>
          </div>

          <div class="col-12 md:col-6">
            <div class="flex flex-column gap-2">
              <label for="categoriaProducto" class="font-medium">Categoría</label>
              <p-select
                inputId="categoriaProducto"
                [options]="categorias()"
                formControlName="categoria_id"
                optionLabel="nombre"
                optionValue="id"
                placeholder="Seleccioná una categoría"
                appendTo="body"
              ></p-select>
              @if (showFieldError('categoria_id')) {
                <small class="text-red-500">Seleccioná una categoría.</small>
              }
            </div>
          </div>

          <div class="col-12 md:col-6">
            <div class="flex flex-column gap-2">
              <label for="marcaProducto" class="font-medium">Marca</label>
              <p-select
                inputId="marcaProducto"
                [options]="marcas()"
                formControlName="marca_id"
                optionLabel="nombre"
                optionValue="id"
                placeholder="Seleccioná una marca"
                appendTo="body"
              ></p-select>
              @if (showFieldError('marca_id')) {
                <small class="text-red-500">Seleccioná una marca.</small>
              }
            </div>
          </div>

          <div class="col-12">
            <div class="flex flex-column gap-2">
              <label for="etiquetasProducto" class="font-medium">Etiquetas</label>
              <p-multiselect
                inputId="etiquetasProducto"
                [options]="etiquetas()"
                formControlName="etiquetas"
                optionLabel="nombre"
                optionValue="id"
                placeholder="Seleccioná etiquetas (opcional)"
                [showClear]="true"
                appendTo="body"
              ></p-multiselect>
            </div>
          </div>

          <div class="col-12">
            <div class="font-medium mb-2">Fotos del producto</div>
            <div class="flex flex-wrap gap-3 mb-3">
              @for (img of productoEnEdicion()?.imagenes ?? []; track img.id) {
                <div class="imagen-thumb-shell">
                  <img [src]="imagenUrl(img.imagen)" alt="Foto del producto" class="imagen-thumb" />
                  <button
                    pButton
                    type="button"
                    icon="pi pi-times"
                    severity="danger"
                    [rounded]="true"
                    [text]="true"
                    size="small"
                    class="imagen-thumb-delete"
                    [loading]="deletingImagenId() === img.id"
                    [disabled]="!!deletingImagenId() || saving()"
                    (click)="confirmDeleteFoto(productoEnEdicion()!, img)"
                  ></button>
                </div>
              }

              @for (url of pendingPreviews(); track url; let i = $index) {
                <div class="imagen-thumb-shell">
                  <img [src]="url" alt="Foto pendiente" class="imagen-thumb imagen-thumb-pending" />
                  <button
                    pButton
                    type="button"
                    icon="pi pi-times"
                    severity="secondary"
                    [rounded]="true"
                    [text]="true"
                    size="small"
                    class="imagen-thumb-delete"
                    (click)="quitarPendiente(i)"
                  ></button>
                </div>
              }

              @if ((productoEnEdicion()?.imagenes?.length ?? 0) + pendingFiles().length < 3) {
                <button type="button" class="upload-dropzone-mini" (click)="fotoInput.click()">
                  <i class="pi pi-plus text-primary"></i>
                  <span class="text-sm text-600">Agregar foto</span>
                </button>
              }
            </div>

            <input
              #fotoInput
              type="file"
              hidden
              accept="image/jpeg,image/png,image/webp"
              (change)="onFotoSelected($event, fotoInput)"
            />
          </div>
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
      .producto-inactivo td {
        opacity: 0.45;
      }

      .producto-inactivo td:first-child,
      .producto-inactivo td:nth-child(2) {
        opacity: 1;
      }

      .descripcion-textarea {
        resize: vertical;
      }

      .tabla-foto {
        width: 40px;
        height: 40px;
        object-fit: cover;
        border-radius: 4px;
        flex-shrink: 0;
        display: block;
        border: 1px solid var(--p-surface-border);
      }

      .tabla-foto-placeholder {
        width: 40px;
        height: 40px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 4px;
        background: var(--p-surface-100);
      }

      .desc-clamp {
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      :host ::ng-deep .p-tag {
        max-width: 100%;
      }

      .imagen-thumb-shell {
        position: relative;
        width: 80px;
        height: 80px;
        flex-shrink: 0;
      }

      .imagen-thumb {
        width: 80px;
        height: 80px;
        object-fit: cover;
        border-radius: 6px;
        display: block;
        border: 1px solid var(--p-surface-border);
      }

      .imagen-thumb-pending {
        opacity: 0.75;
        outline: 2px dashed var(--p-primary-color);
      }

      .imagen-thumb-delete {
        position: absolute;
        top: -6px;
        right: -6px;
        width: 22px !important;
        height: 22px !important;
        padding: 0 !important;
      }

      .upload-dropzone-mini {
        width: 80px;
        height: 80px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.3rem;
        border: 2px dashed var(--p-primary-color);
        border-radius: 6px;
        background: transparent;
        cursor: pointer;
        flex-shrink: 0;
      }
    `,
  ],
})
export class ProductosComponent implements OnInit, OnDestroy {
  @ViewChild('dt') private readonly dt?: Table;

  private _currentFirst = 0;
  private _currentRows = 10;

  private readonly fb = inject(FormBuilder);
  private readonly productoService = inject(ProductoService);
  private readonly categoriaService = inject(CategoriaService);
  private readonly marcaService = inject(MarcaService);
  private readonly etiquetaService = inject(EtiquetaService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly apiUrl = environment.apiUrl.replace(/\/$/, '');
  private readonly precioFormatter = new Intl.NumberFormat('es-PY', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  protected readonly productos = signal<Producto[]>([]);
  protected readonly categorias = signal<Categoria[]>([]);
  protected readonly marcas = signal<Marca[]>([]);
  protected readonly etiquetas = signal<Etiqueta[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly totalRecords = signal(0);
  protected readonly dialogVisible = signal(false);
  protected readonly editingProductoId = signal<number | null>(null);
  protected readonly productoEnEdicion = signal<Producto | null>(null);
  protected readonly pendingFiles = signal<File[]>([]);
  protected readonly pendingPreviews = signal<string[]>([]);
  protected readonly deletingImagenId = signal<number | null>(null);
  protected readonly togglingId = signal<number | null>(null);

  protected readonly filterForm = this.fb.group({
    nombre:      [''],
    codigo:      [''],
    descripcion: [''],
    categoria_id:[null as number | null],
    marca_id:    [null as number | null],
    etiquetas:   [[] as number[]],
  });

  protected readonly productoForm = this.fb.group({
    nombre:      this.fb.nonNullable.control('', Validators.required),
    codigo:      this.fb.nonNullable.control(''),
    descripcion: this.fb.nonNullable.control(''),
    precio:      this.fb.control<number | null>(null, [Validators.required, Validators.min(1)]),
    categoria_id:this.fb.control<number | null>(null, Validators.required),
    marca_id:    this.fb.control<number | null>(null, Validators.required),
    etiquetas:   this.fb.nonNullable.control<number[]>([]),
  });

  protected readonly categoriaFilterOptions = signal<Array<{ id: number | null; nombre: string }>>([
    { id: null, nombre: 'Todas las categorías' },
  ]);

  ngOnInit(): void {
    forkJoin({
      categorias: this.categoriaService.getAll(),
      marcas:    this.marcaService.getAll(),
      etiquetas: this.etiquetaService.getAll(),
    }).subscribe({
      next: ({ categorias, marcas, etiquetas }) => {
        this.categorias.set(categorias);
        this.categoriaFilterOptions.set([{ id: null, nombre: 'Todas las categorías' }, ...categorias]);
        this.marcas.set(marcas);
        this.etiquetas.set(etiquetas);
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No fue posible cargar las opciones de filtrado.',
        });
      },
    });
  }

  ngOnDestroy(): void {
    this.limpiarPendientes();
  }

  protected onLazyLoad(event: TableLazyLoadEvent): void {
    this._currentFirst = event.first ?? 0;
    this._currentRows  = event.rows  ?? 10;
    const page = Math.floor(this._currentFirst / this._currentRows) + 1;
    this.cargarProductos(page, this._currentRows);
  }

  protected buscar(): void {
    this._currentFirst = 0;
    if (this.dt) this.dt.first = 0;
    this.cargarProductos(1, this._currentRows);
  }

  protected limpiarFiltros(): void {
    this.filterForm.reset({
      nombre: '',
      codigo: '',
      descripcion: '',
      categoria_id: null,
      marca_id: null,
      etiquetas: [],
    });
    this.buscar();
  }

  protected openCreateDialog(): void {
    this.editingProductoId.set(null);
    this.productoEnEdicion.set(null);
    this.productoForm.reset({ nombre: '', codigo: '', descripcion: '', precio: null, categoria_id: null, marca_id: null, etiquetas: [] });
    this.limpiarPendientes();
    this.dialogVisible.set(true);
  }

  protected openEditDialog(producto: Producto): void {
    this.editingProductoId.set(producto.id);
    this.productoEnEdicion.set(producto);
    this.productoForm.reset({
      nombre:      producto.nombre,
      codigo:      producto.codigo ?? '',
      descripcion: producto.descripcion ?? '',
      precio:      producto.precio,
      categoria_id: producto.categoria_id,
      marca_id:    producto.marca_id,
      etiquetas:   producto.etiquetas.map((e) => e.id),
    });
    this.limpiarPendientes();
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
    if (this.saving() || this.deletingImagenId()) return;
    this.dialogVisible.set(false);
    this.editingProductoId.set(null);
    this.productoEnEdicion.set(null);
    this.productoForm.reset({ nombre: '', codigo: '', descripcion: '', precio: null, categoria_id: null, marca_id: null, etiquetas: [] });
    this.limpiarPendientes();
  }

  protected save(): void {
    if (this.productoForm.invalid) {
      this.productoForm.markAllAsTouched();
      return;
    }

    const value = this.productoForm.getRawValue();
    const payload: Partial<ProductoPayload> = {
      nombre:   value.nombre.trim(),
      codigo:   value.codigo.trim() || undefined,
      precio:   value.precio ?? 0,
      categoria_id: value.categoria_id ?? 0,
      marca_id: value.marca_id ?? 0,
      etiquetas: value.etiquetas,
    };
    const descripcion = value.descripcion.trim();
    if (descripcion) payload.descripcion = descripcion;

    this.saving.set(true);

    const editingId = this.editingProductoId();
    const base$ = editingId
      ? this.productoService.update(editingId, payload)
      : this.productoService.create(payload as ProductoPayload);

    base$
      .pipe(
        switchMap((producto) => {
          const files = this.pendingFiles();
          if (!files.length) return of(producto);
          return files.reduce(
            (acc$: Observable<Producto>, file) =>
              acc$.pipe(switchMap(() => this.productoService.uploadImagen(producto.id, file))),
            of(producto)
          );
        }),
        finalize(() => this.saving.set(false))
      )
      .subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Operación exitosa',
            detail: editingId ? 'El producto fue actualizado.' : 'El producto fue creado.',
          });
          this.closeDialog();
          if (editingId) {
            this.recargarPaginaActual();
          } else {
            this._currentFirst = 0;
            if (this.dt) this.dt.first = 0;
            this.cargarProductos(1, this._currentRows);
          }
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No fue posible guardar el producto.',
          });
        },
      });
  }

  protected toggleActivo(producto: Producto): void {
    if (this.togglingId()) return;
    this.togglingId.set(producto.id);
    this.productoService
      .toggleActivo(producto.id)
      .pipe(finalize(() => this.togglingId.set(null)))
      .subscribe({
        next: (actualizado) => {
          this.actualizarProductoLocal(actualizado);
          const estado = actualizado.activo ? 'activado' : 'desactivado';
          this.messageService.add({
            severity: 'success',
            summary: 'Estado actualizado',
            detail: `El producto fue ${estado}.`,
          });
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No fue posible cambiar el estado del producto.',
          });
        },
      });
  }

  protected confirmDelete(producto: Producto): void {
    this.confirmationService.confirm({
      header: 'Eliminar producto',
      message: `Se eliminará el producto "${producto.nombre}".`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.productoService.delete(producto.id).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Eliminado',
              detail: 'El producto fue eliminado.',
            });
            this.recargarPaginaActual();
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'No fue posible eliminar el producto.',
            });
          },
        });
      },
    });
  }

  protected onFotoSelected(_event: Event, input: HTMLInputElement): void {
    const file = input.files?.[0] ?? null;
    input.value = '';
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      this.messageService.add({ severity: 'warn', summary: 'Formato inválido', detail: 'Solo JPG, PNG o WEBP.' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.messageService.add({ severity: 'warn', summary: 'Archivo demasiado grande', detail: 'Máximo 5 MB.' });
      return;
    }

    const totalActuales = this.productoEnEdicion()?.imagenes.length ?? 0;
    if (totalActuales + this.pendingFiles().length >= 3) {
      this.messageService.add({ severity: 'warn', summary: 'Límite alcanzado', detail: 'El producto ya tiene 3 fotos.' });
      return;
    }

    this.pendingFiles.update((files) => [...files, file]);
    this.pendingPreviews.update((urls) => [...urls, URL.createObjectURL(file)]);
  }

  protected quitarPendiente(index: number): void {
    const url = this.pendingPreviews()[index];
    if (url) URL.revokeObjectURL(url);
    this.pendingFiles.update((files) => files.filter((_, i) => i !== index));
    this.pendingPreviews.update((urls) => urls.filter((_, i) => i !== index));
  }

  protected confirmDeleteFoto(producto: Producto, imagen: ProductoImagen): void {
    if (this.deletingImagenId()) return;
    this.confirmationService.confirm({
      header: 'Eliminar foto',
      message: '¿Eliminás esta foto del producto?',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.deletingImagenId.set(imagen.id);
        this.productoService
          .deleteImagen(producto.id, imagen.id)
          .pipe(finalize(() => this.deletingImagenId.set(null)))
          .subscribe({
            next: (productoActualizado) => {
              this.actualizarProductoLocal(productoActualizado);
              this.messageService.add({
                severity: 'success',
                summary: 'Foto eliminada',
                detail: 'La foto fue eliminada.',
              });
            },
            error: () => {
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'No fue posible eliminar la foto.',
              });
            },
          });
      },
    });
  }

  protected imagenUrl(path: string): string {
    return `${this.apiUrl}/${path.replace(/^\/+/, '')}`;
  }

  protected precioLabel(precio: number): string {
    return `Gs. ${this.precioFormatter.format(precio)}`;
  }

  protected showFieldError(controlName: 'nombre' | 'precio' | 'categoria_id' | 'marca_id'): boolean {
    const control = this.productoForm.controls[controlName];
    return control.invalid && control.touched;
  }

  private cargarProductos(page: number, rows: number): void {
    const f = this.filterForm.getRawValue();
    const filtros = {
      page,
      per_page: rows,
      ...(f.nombre?.trim()       && { nombre:      f.nombre.trim() }),
      ...(f.codigo?.trim()       && { codigo:      f.codigo.trim() }),
      ...(f.descripcion?.trim()  && { descripcion: f.descripcion.trim() }),
      ...(f.categoria_id != null && { categoria_id: f.categoria_id }),
      ...(f.marca_id   != null   && { marca_id:    f.marca_id }),
      ...(f.etiquetas?.length    && { etiquetas:   f.etiquetas }),
    };

    this.loading.set(true);
    this.productoService
      .getPaginados(filtros)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (result) => {
          this.productos.set(result.items);
          this.totalRecords.set(result.total);
        },
        error: () => {
          this.productos.set([]);
          this.totalRecords.set(0);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No fue posible cargar los productos.',
          });
        },
      });
  }

  private recargarPaginaActual(): void {
    const page = Math.floor(this._currentFirst / this._currentRows) + 1;
    this.cargarProductos(page, this._currentRows);
  }

  private actualizarProductoLocal(actualizado: Producto): void {
    this.productoEnEdicion.set(actualizado);
    this.productos.update((list) => list.map((p) => (p.id === actualizado.id ? actualizado : p)));
  }

  private limpiarPendientes(): void {
    this.pendingPreviews().forEach((url) => URL.revokeObjectURL(url));
    this.pendingFiles.set([]);
    this.pendingPreviews.set([]);
  }
}
