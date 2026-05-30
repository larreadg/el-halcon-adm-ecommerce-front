import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse, requireData } from '../models/api.model';
import { Banner, BannerPayload } from '../models/banner.model';

@Injectable({ providedIn: 'root' })
export class BannerService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/banners`;

  getAll(): Observable<Banner[]> {
    return this.http.get<ApiResponse<Banner[]>>(this.baseUrl).pipe(map((r) => r.data ?? []));
  }

  create(payload: BannerPayload): Observable<Banner> {
    return this.http.post<ApiResponse<Banner>>(this.baseUrl, this.buildFormData(payload)).pipe(map((r) => requireData(r)));
  }

  update(id: number, payload: BannerPayload): Observable<Banner> {
    return this.http.post<ApiResponse<Banner>>(`${this.baseUrl}/${id}`, this.buildFormData(payload)).pipe(map((r) => requireData(r)));
  }

  deleteImagen(id: number): Observable<Banner> {
    return this.http.delete<ApiResponse<Banner>>(`${this.baseUrl}/${id}/imagen`).pipe(map((r) => requireData(r)));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/${id}`).pipe(map(() => void 0));
  }

  private buildFormData(payload: BannerPayload): FormData {
    const fd = new FormData();
    fd.append('nombre', payload.nombre);
    if (payload.descripcion) fd.append('descripcion', payload.descripcion);
    fd.append('fecha_desde', payload.fecha_desde);
    fd.append('fecha_hasta', payload.fecha_hasta);
    if (payload.imagen)        fd.append('imagen',        payload.imagen);
    if (payload.imagen_mobile) fd.append('imagen_mobile', payload.imagen_mobile);
    return fd;
  }
}
