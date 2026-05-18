export interface ProductoImagen {
  id: number;
  imagen: string;
  orden: number;
}

export interface Producto {
  id: number;
  nombre: string;
  codigo: string | null;
  descripcion: string | null;
  precio: number;
  precio_final: number;
  descuento: number;
  activo: number;
  categoria_id: number;
  categoria_nombre: string;
  marca_id: number;
  marca_nombre: string;
  imagenes: ProductoImagen[];
  etiquetas: { id: number; nombre: string }[];
  creado_por: number | null;
  modificado_por: number | null;
  creado_el: string;
  modificado_el: string | null;
}

export interface ProductoPayload {
  nombre: string;
  codigo?: string;
  descripcion?: string;
  precio: number;
  categoria_id: number;
  marca_id: number;
  etiquetas?: number[];
}

export interface ProductoFiltros {
  page: number;
  per_page: number;
  nombre?: string;
  codigo?: string;
  descripcion?: string;
  precio_min?: number;
  precio_max?: number;
  categoria_id?: number;
  marca_id?: number;
  etiquetas?: number[];
}

export interface ProductosPaginados {
  items: Producto[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}
