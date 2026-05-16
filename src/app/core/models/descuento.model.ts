export interface Descuento {
  id: number;
  nombre: string;
  porcentaje: number;
  fecha_desde: string;
  fecha_hasta: string;
  producto_id: number | null;
  etiqueta_id: number | null;
  marca_id: number | null;
  categoria_id: number | null;
  producto_nombre: string | null;
  etiqueta_nombre: string | null;
  marca_nombre: string | null;
  categoria_nombre: string | null;
  creado_por: number | null;
  modificado_por: number | null;
  creado_el: string;
  modificado_el: string | null;
}

export interface DescuentoPayload {
  nombre: string;
  porcentaje: number;
  fecha_desde: string;
  fecha_hasta: string;
  producto_id?: number;
  etiqueta_id?: number;
  marca_id?: number;
  categoria_id?: number;
}
