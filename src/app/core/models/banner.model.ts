export interface Banner {
  id: number;
  nombre: string;
  descripcion: string | null;
  imagen: string | null;
  imagen_mobile: string | null;
  fecha_desde: string;
  fecha_hasta: string;
  creado_por: number | null;
  modificado_por: number | null;
  creado_el: string;
  modificado_el: string | null;
}

export interface BannerPayload {
  nombre: string;
  descripcion?: string | null;
  fecha_desde: string;
  fecha_hasta: string;
  imagen?: File | null;
  imagen_mobile?: File | null;
}
