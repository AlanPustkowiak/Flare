import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';

interface ProblemDetail {
  status: number;
  detail: string;
  errors?: { field: string; message: string }[];
}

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
  if (!isProblemDetail(body)) return 'Wystąpił nieoczekiwany błąd';
  return body.errors?.length ? body.errors.map(({ message }) => message).join(', ') : body.detail;
}

function isProblemDetail(body: unknown): body is ProblemDetail {
  return typeof body === 'object' && body !== null && 'detail' in body && typeof body.detail === 'string';
}
