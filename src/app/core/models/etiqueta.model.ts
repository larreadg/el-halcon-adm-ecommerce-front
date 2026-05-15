export interface Etiqueta {
  id: number;
  nombre: string;
  creado_por: number | null;
  modificado_por: number | null;
  creado_el: string;
  modificado_el: string | null;
}

export interface EtiquetaPayload {
  nombre: string;
}
