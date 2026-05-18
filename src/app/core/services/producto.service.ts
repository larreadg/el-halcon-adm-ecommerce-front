import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse, requireData } from '../models/api.model';
import { Producto, ProductoFiltros, ProductoPayload, ProductosPaginados } from '../models/producto.model';

@Injectable({ providedIn: 'root' })
export class ProductoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/productos`;

  getAll(): Observable<Producto[]> {
    return this.getPaginados({ page: 1, per_page: 9999 }).pipe(map((r) => r.items));
  }

  getPaginados(filtros: ProductoFiltros): Observable<ProductosPaginados> {
    let params = new HttpParams()
      .set('page', String(filtros.page))
      .set('per_page', String(filtros.per_page));

    if (filtros.nombre?.trim())      params = params.set('nombre',      filtros.nombre.trim());
    if (filtros.codigo?.trim())      params = params.set('codigo',      filtros.codigo.trim());
    if (filtros.descripcion?.trim()) params = params.set('descripcion', filtros.descripcion.trim());
    if (filtros.precio_min != null)  params = params.set('precio_min',  String(filtros.precio_min));
    if (filtros.precio_max != null)  params = params.set('precio_max',  String(filtros.precio_max));
    if (filtros.categoria_id != null) params = params.set('categoria_id', String(filtros.categoria_id));
    if (filtros.marca_id   != null)  params = params.set('marca_id',    String(filtros.marca_id));
    (filtros.etiquetas ?? []).forEach((id) => { params = params.append('etiquetas[]', String(id)); });

    return this.http
      .get<ApiResponse<ProductosPaginados>>(this.baseUrl, { params })
      .pipe(map((r) => requireData(r)));
  }

  getById(id: number): Observable<Producto> {
    return this.http.get<ApiResponse<Producto>>(`${this.baseUrl}/${id}`).pipe(map((response) => requireData(response)));
  }

  create(payload: ProductoPayload): Observable<Producto> {
    return this.http
      .post<ApiResponse<Producto>>(this.baseUrl, this.buildPayload(payload))
      .pipe(map((response) => requireData(response)));
  }

  update(id: number, payload: Partial<ProductoPayload>): Observable<Producto> {
    return this.http
      .post<ApiResponse<Producto>>(`${this.baseUrl}/${id}`, this.buildPayload(payload))
      .pipe(map((response) => requireData(response)));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/${id}`).pipe(map(() => void 0));
  }

  toggleActivo(id: number): Observable<Producto> {
    return this.http
      .patch<ApiResponse<Producto>>(`${this.baseUrl}/${id}/activo`, null)
      .pipe(map((r) => requireData(r)));
  }

  uploadImagen(id: number, file: File): Observable<Producto> {
    const formData = new FormData();
    formData.append('imagen', file);

    return this.http
      .post<ApiResponse<Producto>>(`${this.baseUrl}/${id}/imagenes`, formData)
      .pipe(map((response) => requireData(response)));
  }

  deleteImagen(id: number, imagenId: number): Observable<Producto> {
    return this.http
      .delete<ApiResponse<Producto>>(`${this.baseUrl}/${id}/imagenes/${imagenId}`)
      .pipe(map((response) => requireData(response)));
  }

  private buildPayload(payload: Partial<ProductoPayload>): FormData {
    const formData = new FormData();

    if (payload.nombre !== undefined) {
      formData.append('nombre', payload.nombre);
    }

    if (payload.codigo !== undefined) {
      formData.append('codigo', payload.codigo);
    }

    if (payload.descripcion !== undefined) {
      formData.append('descripcion', payload.descripcion);
    }

    if (payload.precio !== undefined) {
      formData.append('precio', String(payload.precio));
    }

    if (payload.categoria_id !== undefined) {
      formData.append('categoria_id', String(payload.categoria_id));
    }

    if (payload.marca_id !== undefined) {
      formData.append('marca_id', String(payload.marca_id));
    }

    (payload.etiquetas ?? []).forEach((id) => formData.append('etiquetas[]', String(id)));

    return formData;
  }
}
