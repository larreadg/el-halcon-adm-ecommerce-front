import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse, requireData } from '../models/api.model';
import { Categoria, CategoriaPayload } from '../models/categoria.model';

@Injectable({ providedIn: 'root' })
export class CategoriaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/categorias`;

  getAll(): Observable<Categoria[]> {
    return this.http.get<ApiResponse<Categoria[]>>(`${this.baseUrl}`).pipe(map((response) => response.data ?? []));
  }

  getById(id: number): Observable<Categoria> {
    return this.http.get<ApiResponse<Categoria>>(`${this.baseUrl}/${id}`).pipe(map((response) => requireData(response)));
  }

  create(payload: CategoriaPayload): Observable<Categoria> {
    return this.http
      .post<ApiResponse<Categoria>>(`${this.baseUrl}`, payload)
      .pipe(map((response) => requireData(response)));
  }

  update(id: number, payload: CategoriaPayload): Observable<Categoria> {
    return this.http
      .put<ApiResponse<Categoria>>(`${this.baseUrl}/${id}`, payload)
      .pipe(map((response) => requireData(response)));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/${id}`).pipe(map(() => void 0));
  }
}
