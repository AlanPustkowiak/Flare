import { describe, expect, it } from 'vitest';
import { HttpErrorResponse } from '@angular/common/http';
import { errorMessage } from './http-errors';

describe('errorMessage', () => {
  it.each([
    [new HttpErrorResponse({ status: 0 }), 'Brak połączenia z serwerem'],
    [
      new HttpErrorResponse({
        status: 409,
        error: { status: 409, detail: 'Pracownik z tym adresem email już istnieje' },
      }),
      'Pracownik z tym adresem email już istnieje',
    ],
    [
      new HttpErrorResponse({
        status: 400,
        error: {
          status: 400,
          detail: 'Niepoprawne dane',
          errors: [
            { field: 'name', message: 'Imię i nazwisko są wymagane' },
            { field: 'email', message: 'Niepoprawny format adresu email' },
          ],
        },
      }),
      'Imię i nazwisko są wymagane, Niepoprawny format adresu email',
    ],
    [new HttpErrorResponse({ status: 502, error: 'Bad Gateway' }), 'Wystąpił nieoczekiwany błąd'],
  ])('maps %o to a user message', (response, message) => {
    expect(errorMessage(response)).toBe(message);
  });
});
