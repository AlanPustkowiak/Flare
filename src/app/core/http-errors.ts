import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';

export const httpErrors: HttpInterceptorFn = (request, next) => {
  const snackBar = inject(MatSnackBar);
  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      snackBar.open(errorMessage(error));
      return throwError(() => error);
    }),
  );
};

export function errorMessage(response: HttpErrorResponse): string {
  const body: unknown = response.error;
  if (response.status === 0) return 'Brak połączenia z serwerem';
  if (body && typeof body === 'object') {
    return 'message' in body && typeof body.message === 'string' ? body.message : Object.values(body).join(', ');
  }
  return 'Wystąpił nieoczekiwany błąd';
}
