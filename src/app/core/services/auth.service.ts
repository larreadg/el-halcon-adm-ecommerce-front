import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { map, Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse, requireData } from '../models/api.model';
import { CaptchaData, LoginPayload, LoginResponseData, RegisterResponseData, UsuarioSesion } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly tokenKey = 'el-halcon-token';
  private readonly usuarioKey = 'el-halcon-usuario';
  private readonly tokenSignal = signal<string | null>(this.getStorageItem(this.tokenKey));
  private readonly usuarioSignal = signal<string | null>(this.getStorageItem(this.usuarioKey));
  private readonly baseUrl = `${environment.apiUrl}/api/auth`;

  getCaptcha(): Observable<CaptchaData> {
    return this.http.get<ApiResponse<CaptchaData>>(`${this.baseUrl}/captcha`).pipe(map((response) => requireData(response)));
  }

  login(payload: LoginPayload): Observable<LoginResponseData> {
    return this.http.post<ApiResponse<LoginResponseData>>(`${this.baseUrl}/login`, payload).pipe(
      map((response) => requireData(response)),
      tap(({ token, usuario }) => {
        localStorage.setItem(this.tokenKey, token);
        localStorage.setItem(this.usuarioKey, usuario);
        this.tokenSignal.set(token);
        this.usuarioSignal.set(usuario);
      }),
    );
  }

  register(usuario: string, clave: string): Observable<RegisterResponseData> {
    const payload: LoginPayload = {
      usuario,
      clave,
      captcha_token: '',
      captcha_respuesta: '',
    };

    return this.http
      .post<ApiResponse<RegisterResponseData>>(`${this.baseUrl}/register`, payload)
      .pipe(map((response) => requireData(response)));
  }

  me(): Observable<UsuarioSesion> {
    return this.http.get<ApiResponse<UsuarioSesion>>(`${this.baseUrl}/me`).pipe(map((response) => requireData(response)));
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.usuarioKey);
    this.tokenSignal.set(null);
    this.usuarioSignal.set(null);
    void this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return this.tokenSignal();
  }

  isLoggedIn(): boolean {
    return !!this.tokenSignal();
  }

  getUsuario(): string | null {
    return this.usuarioSignal();
  }

  private getStorageItem(key: string): string | null {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
  }
}
