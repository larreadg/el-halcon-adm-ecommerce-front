import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../services/auth.service';

const PUBLIC_ENDPOINTS = ['/api/auth/login', '/api/auth/register', '/api/auth/captcha'];

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const authService = inject(AuthService);
  const isPublicEndpoint = PUBLIC_ENDPOINTS.some((endpoint) => request.url.includes(endpoint));
  const token = authService.getToken();

  const authenticatedRequest =
    !isPublicEndpoint && token
      ? request.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`,
          },
        })
      : request;

  return next(authenticatedRequest).pipe(
    catchError((error: unknown) => {
      if (!isPublicEndpoint && error instanceof HttpErrorResponse && error.status === 401) {
        authService.logout();
      }

      return throwError(() => error);
    }),
  );
};
