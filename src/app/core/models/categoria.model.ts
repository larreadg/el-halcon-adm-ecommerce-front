export interface Categoria {
  id: number;
  nombre: string;
  padre_id: number | null;
  padre_nombre: string | null;
  creado_por: number | null;
  modificado_por: number | null;
  creado_el: string;
  modificado_el: string | null;
}

export interface CategoriaPayload {
  nombre: string;
  padre_id?: number | null;
}
