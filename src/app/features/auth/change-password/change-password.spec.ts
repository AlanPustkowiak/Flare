import { beforeEach, describe, expect, it, MockInstance, vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Auth } from '../../../core/auth/auth';
import ChangePassword from './change-password';

describe('ChangePassword', () => {
  let http: HttpTestingController;
  let navigate: MockInstance<Router['navigate']>;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    http = TestBed.inject(HttpTestingController);
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    TestBed.inject(Auth).currentUser.set({
      id: 1,
      firstName: 'Jan',
      roles: ['Pracownik'],
      permissions: [],
      mustChangePassword: true,
    });
  });

  async function submit(...passwords: string[]) {
    const fixture = TestBed.createComponent(ChangePassword);
    const element = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    element.querySelectorAll('input').forEach((input, index) => {
      input.value = passwords[index] ?? '';
      input.dispatchEvent(new Event('input'));
    });
    element.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    return element;
  }

  it('changes a forced temporary password without asking for the current password', async () => {
    const element = await submit('moje nowe haslo', 'moje nowe haslo');
    expect(element.textContent).toContain('Twoje hasło ustawił administrator');
    expect(element.textContent).not.toContain('Obecne hasło');

    const change = http.expectOne({ method: 'PUT', url: '/api/auth/password' });
    expect(change.request.body).toEqual({ currentPassword: null, newPassword: 'moje nowe haslo' });
    change.flush(null, { status: 204, statusText: 'No Content' });
    const user = {
      id: 1,
      firstName: 'Jan',
      roles: ['Pracownik'],
      permissions: [],
      mustChangePassword: false,
    };
    (await vi.waitFor(() => http.expectOne('/api/auth/me'))).flush(user);

    await vi.waitFor(() => {
      expect(navigate).toHaveBeenCalledWith(['/']);
    });
    expect(TestBed.inject(Auth).currentUser()).toEqual(user);
  });

  it('requires the current password for a voluntary password change', async () => {
    TestBed.inject(Auth).currentUser.set({
      id: 1,
      firstName: 'Jan',
      roles: ['Pracownik'],
      permissions: [],
      mustChangePassword: false,
    });
    const element = await submit('stare-haslo-123', 'moje nowe haslo', 'moje nowe haslo');
    expect(element.textContent).toContain('Obecne hasło');

    const change = http.expectOne({ method: 'PUT', url: '/api/auth/password' });
    expect(change.request.body).toEqual({ currentPassword: 'stare-haslo-123', newPassword: 'moje nowe haslo' });
    change.flush(null, { status: 204, statusText: 'No Content' });
    (await vi.waitFor(() => http.expectOne('/api/auth/me'))).flush({
      id: 1,
      firstName: 'Jan',
      roles: ['Pracownik'],
      permissions: [],
      mustChangePassword: false,
    });

    await vi.waitFor(() => {
      expect(navigate).toHaveBeenCalledWith(['/']);
    });
  });

  it('does not send a password that is too short or repeated wrong', async () => {
    const element = await submit('krotkie', 'inne');

    expect(element.textContent).toContain('Nowe hasło musi mieć co najmniej 12 znaków');
    expect(element.textContent).toContain('Hasła nie są takie same');
    http.expectNone('/api/auth/password');
  });
});
