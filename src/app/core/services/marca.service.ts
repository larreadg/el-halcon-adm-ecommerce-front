import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse, requireData } from '../models/api.model';
import { Marca, MarcaPayload } from '../models/marca.model';

@Injectable({ providedIn: 'root' })
export class MarcaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/marcas`;

  getAll(): Observable<Marca[]> {
    return this.http.get<ApiResponse<Marca[]>>(`${this.baseUrl}`).pipe(map((response) => response.data ?? []));
  }

  getById(id: number): Observable<Marca> {
    return this.http.get<ApiResponse<Marca>>(`${this.baseUrl}/${id}`).pipe(map((response) => requireData(response)));
  }

  create(payload: MarcaPayload): Observable<Marca> {
    return this.http
      .post<ApiResponse<Marca>>(`${this.baseUrl}`, this.buildPayload(payload))
      .pipe(map((response) => requireData(response)));
  }

  update(id: number, payload: MarcaPayload): Observable<Marca> {
    return this.http
      .post<ApiResponse<Marca>>(`${this.baseUrl}/${id}`, this.buildPayload(payload))
      .pipe(map((response) => requireData(response)));
  }

  deleteImagen(id: number): Observable<Marca> {
    return this.http.delete<ApiResponse<Marca>>(`${this.baseUrl}/${id}/imagen`).pipe(map((response) => requireData(response)));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/${id}`).pipe(map(() => void 0));
  }

  private buildPayload(payload: MarcaPayload): FormData {
    const formData = new FormData();
    formData.append('nombre', payload.nombre);

    if (payload.imagen) {
      formData.append('imagen', payload.imagen);
    }

    return formData;
  }
}
