import { describe, expect, it } from 'vitest';
import { HttpErrorResponse } from '@angular/common/http';
import { errorMessage } from './http-errors';

describe('errorMessage', () => {
  it.each([
    [new HttpErrorResponse({ status: 0 }), 'Brak połączenia z serwerem'],
    [new HttpErrorResponse({ status: 404, error: { success: false, message: 'Nie znaleziono' } }), 'Nie znaleziono'],
    [new HttpErrorResponse({ status: 400, error: { name: 'Wymagane', email: 'Zły email' } }), 'Wymagane, Zły email'],
    [new HttpErrorResponse({ status: 500, error: 'boom' }), 'Wystąpił nieoczekiwany błąd'],
  ])('maps %o to a user message', (response, message) => {
    expect(errorMessage(response)).toBe(message);
  });
});
