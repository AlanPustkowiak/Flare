import { describe, expect, it, vi } from 'vitest';
import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideRouter, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Auth } from './auth/auth';
import { errorMessage, httpErrors } from './http-errors';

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
            { field: 'firstName', message: 'Imię jest wymagane' },
            { field: 'email', message: 'Niepoprawny format adresu email' },
          ],
        },
      }),
      'Imię jest wymagane, Niepoprawny format adresu email',
    ],
    [new HttpErrorResponse({ status: 502, error: 'Bad Gateway' }), 'Wystąpił nieoczekiwany błąd'],
  ])('maps %o to a user message', (response, message) => {
    expect(errorMessage(response)).toBe(message);
  });
});

describe('httpErrors', () => {
  function setUp() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([httpErrors])), provideHttpClientTesting(), provideRouter([])],
    });
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'url', 'get').mockReturnValue('/employees');
    return {
      http: TestBed.inject(HttpClient),
      backend: TestBed.inject(HttpTestingController),
      auth: TestBed.inject(Auth),
      navigate: vi.spyOn(router, 'navigate').mockResolvedValue(true),
      snackBar: vi.spyOn(TestBed.inject(MatSnackBar), 'open'),
    };
  }

  it('logs the user out and sends them to the login page when the session expires', async () => {
    const { http, backend, auth, navigate, snackBar } = setUp();
    auth.currentUser.set({
      id: 1,
      firstName: 'Jan',
      roles: ['Pracownik'],
      permissions: [],
      mustChangePassword: false,
    });

    const request = firstValueFrom(http.get('/api/employees'));
    backend.expectOne('/api/employees').flush(null, { status: 401, statusText: 'Unauthorized' });
    await expect(request).rejects.toBeInstanceOf(HttpErrorResponse);

    expect(auth.currentUser()).toBeNull();
    expect(snackBar).toHaveBeenCalledWith('Sesja wygasła. Zaloguj się ponownie');
    expect(navigate).toHaveBeenCalledWith(['/login'], { queryParams: { returnUrl: '/employees' } });
  });

  it('leaves a 401 from the login endpoint to the login form', async () => {
    const { http, backend, navigate, snackBar } = setUp();

    const request = firstValueFrom(http.post('/api/auth/login', null));
    backend.expectOne('/api/auth/login').flush(null, { status: 401, statusText: 'Unauthorized' });
    await expect(request).rejects.toBeInstanceOf(HttpErrorResponse);

    expect(snackBar).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });
});
