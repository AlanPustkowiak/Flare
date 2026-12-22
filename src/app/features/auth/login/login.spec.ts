import { beforeEach, describe, expect, it, MockInstance, vi } from 'vitest';
import { HttpParams, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Auth } from '../../../core/auth/auth';
import Login from './login';

describe('Login', () => {
  let http: HttpTestingController;
  let navigateByUrl: MockInstance<Router['navigateByUrl']>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    http = TestBed.inject(HttpTestingController);
    navigateByUrl = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
  });

  async function signIn(returnUrl?: string) {
    const fixture = TestBed.createComponent(Login);
    if (returnUrl) fixture.componentRef.setInput('returnUrl', returnUrl);
    const element = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    element.querySelectorAll('input').forEach((input, index) => {
      input.value = ['jan@flare.pl', 'tajne haslo'][index] ?? '';
      input.dispatchEvent(new Event('input'));
    });
    element.querySelector('form')?.dispatchEvent(new Event('submit'));
    const login = await vi.waitFor(() => http.expectOne({ method: 'POST', url: '/api/auth/login' }));
    return { fixture, element, login };
  }

  it('shows the message from the API when the credentials are wrong', async () => {
    const { fixture, element, login } = await signIn();

    login.flush({ status: 401, detail: 'Nieprawidłowy email lub hasło' }, { status: 401, statusText: 'Unauthorized' });
    await fixture.whenStable();

    expect(element.textContent).toContain('Nieprawidłowy email lub hasło');
    expect(navigateByUrl).not.toHaveBeenCalled();
  });

  it('sends the credentials as a form, loads the user and returns to the requested page', async () => {
    const { login } = await signIn('/employees/5');

    expect((login.request.body as HttpParams).toString()).toBe('email=jan@flare.pl&password=tajne%20haslo');
    login.flush(null, { status: 204, statusText: 'No Content' });
    const user = {
      id: 1,
      firstName: 'Jan',
      roles: ['Pracownik'],
      permissions: [],
      mustChangePassword: false,
    };
    (await vi.waitFor(() => http.expectOne('/api/auth/me'))).flush(user);

    await vi.waitFor(() => {
      expect(navigateByUrl).toHaveBeenCalledWith('/employees/5');
    });
    expect(TestBed.inject(Auth).currentUser()).toEqual(user);
  });

  it('ignores a return address outside the app', async () => {
    const { login } = await signIn('//zla-strona.pl');
    login.flush(null, { status: 204, statusText: 'No Content' });
    (await vi.waitFor(() => http.expectOne('/api/auth/me'))).flush({ id: 1, firstName: 'Jan' });

    await vi.waitFor(() => {
      expect(navigateByUrl).toHaveBeenCalledWith('/');
    });
  });
});
