import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { Auth } from './auth/auth';

interface ProblemDetail {
  status: number;
  detail: string;
  errors?: { field: string; message: string }[];
}

export const httpErrors: HttpInterceptorFn = (request, next) => {
  const snackBar = inject(MatSnackBar);
  const auth = inject(Auth);
  const router = inject(Router);
  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401) {
        snackBar.open(errorMessage(error));
      } else if (!request.url.startsWith('/api/auth/')) {
        // A 401 from /api/auth/ (wrong password, not logged in yet) is handled by the caller.
        auth.currentUser.set(null);
        snackBar.open('Sesja wygasła. Zaloguj się ponownie');
        void router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
      }
      return throwError(() => error);
    }),
  );
};

export function errorMessage(response: HttpErrorResponse): string {
  const body: unknown = response.error;
  if (response.status === 0) return 'Brak połączenia z serwerem';
  if (!isProblemDetail(body)) return 'Wystąpił nieoczekiwany błąd';
  return body.errors?.length ? body.errors.map(({ message }) => message).join(', ') : body.detail;
}

export function isProblemDetail(body: unknown): body is ProblemDetail {
  return typeof body === 'object' && body !== null && 'detail' in body && typeof body.detail === 'string';
}
