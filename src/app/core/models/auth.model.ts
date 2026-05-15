export interface LoginPayload {
  usuario: string;
  clave: string;
  captcha_token: string;
  captcha_respuesta: string;
}

export interface LoginResponseData {
  token: string;
  usuario: string;
}

export interface CaptchaData {
  captcha_token: string;
  captcha_imagen: string;
}

export type LoginResult = LoginResponseData;

export interface RegisterResponseData {
  id: number;
  usuario: string;
}

export interface UsuarioSesion {
  id?: number;
  usuario: string;
}
