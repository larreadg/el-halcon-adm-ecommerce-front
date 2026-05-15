import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse, requireData } from '../models/api.model';
import { Etiqueta, EtiquetaPayload } from '../models/etiqueta.model';

@Injectable({ providedIn: 'root' })
export class EtiquetaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/etiquetas`;

  getAll(): Observable<Etiqueta[]> {
    return this.http.get<ApiResponse<Etiqueta[]>>(`${this.baseUrl}`).pipe(map((response) => response.data ?? []));
  }

  getById(id: number): Observable<Etiqueta> {
    return this.http.get<ApiResponse<Etiqueta>>(`${this.baseUrl}/${id}`).pipe(map((response) => requireData(response)));
  }

  create(payload: EtiquetaPayload): Observable<Etiqueta> {
    return this.http
      .post<ApiResponse<Etiqueta>>(`${this.baseUrl}`, payload)
      .pipe(map((response) => requireData(response)));
  }

  update(id: number, payload: EtiquetaPayload): Observable<Etiqueta> {
    return this.http
      .put<ApiResponse<Etiqueta>>(`${this.baseUrl}/${id}`, payload)
      .pipe(map((response) => requireData(response)));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/${id}`).pipe(map(() => void 0));
  }
}
