import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ApiResponse, requireData } from '../models/api.model';
import { Parametro, ParametroPayload, ParametroUpdatePayload } from '../models/parametro.model';

@Injectable({ providedIn: 'root' })
export class ParametroService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/parametros`;

  getAll(): Observable<Parametro[]> {
    return this.http.get<ApiResponse<Parametro[]>>(this.baseUrl).pipe(map((r) => requireData(r)));
  }

  create(payload: ParametroPayload): Observable<Parametro> {
    return this.http.post<ApiResponse<Parametro>>(this.baseUrl, payload).pipe(map((r) => requireData(r)));
  }

  update(clave: string, payload: ParametroUpdatePayload): Observable<Parametro> {
    return this.http.put<ApiResponse<Parametro>>(`${this.baseUrl}/${clave}`, payload).pipe(map((r) => requireData(r)));
  }

  delete(clave: string): Observable<void> {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/${clave}`).pipe(map(() => void 0));
  }
}
