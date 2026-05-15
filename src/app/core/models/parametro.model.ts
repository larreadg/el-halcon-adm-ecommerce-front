export interface Parametro {
  clave: string;
  valor: string;
  descripcion: string | null;
  creado_por: number | null;
  modificado_por: number | null;
  creado_el: string;
  modificado_el: string | null;
}

export interface ParametroPayload {
  clave: string;
  valor: string;
  descripcion?: string;
}

export interface ParametroUpdatePayload {
  valor: string;
  descripcion?: string;
}
