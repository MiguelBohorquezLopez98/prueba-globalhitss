import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

// Endpoints excluidos del logout automatico:
// - auth/login: un 401 aqui es "credenciales invalidas", lo maneja el propio formulario.
// - auth/logout: evita un loop infinito si el logout de limpieza (ver AuthService.clearSession)
//   tambien recibe 401 porque el token ya era invalido.
const AUTO_LOGOUT_EXCLUDED = ['/auth/login', '/auth/logout'];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth   = inject(AuthService);
  const router = inject(Router);
  const token  = auth.getToken();

  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    });
  }

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const isExcluded = AUTO_LOGOUT_EXCLUDED.some(path => req.url.includes(path));

      if (err.status === 401 && token && !isExcluded) {
        auth.clearSession();
        router.navigate(['/login'], { queryParams: { sesionExpirada: 1 } });
      }

      return throwError(() => err);
    })
  );
};
