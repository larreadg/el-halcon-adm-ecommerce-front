import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse, requireData } from '../models/api.model';
import { Descuento, DescuentoPayload } from '../models/descuento.model';

@Injectable({ providedIn: 'root' })
export class DescuentoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/descuentos`;

  getAll(): Observable<Descuento[]> {
    return this.http.get<ApiResponse<Descuento[]>>(this.baseUrl).pipe(map((response) => response.data ?? []));
  }

  getById(id: number): Observable<Descuento> {
    return this.http.get<ApiResponse<Descuento>>(`${this.baseUrl}/${id}`).pipe(map((response) => requireData(response)));
  }

  create(payload: DescuentoPayload): Observable<Descuento> {
    return this.http.post<ApiResponse<Descuento>>(this.baseUrl, payload).pipe(map((response) => requireData(response)));
  }

  update(id: number, payload: DescuentoPayload): Observable<Descuento> {
    return this.http.put<ApiResponse<Descuento>>(`${this.baseUrl}/${id}`, payload).pipe(map((response) => requireData(response)));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/${id}`).pipe(map(() => void 0));
  }
}
