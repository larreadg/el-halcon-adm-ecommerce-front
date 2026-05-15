export interface Marca {
  id: number;
  nombre: string;
  imagen: string | null;
  creado_por: number | null;
  modificado_por: number | null;
  creado_el: string;
  modificado_el: string | null;
}

export interface MarcaPayload {
  nombre: string;
  imagen?: File | null;
}
