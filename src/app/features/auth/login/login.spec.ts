import { describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import Login from './login';

describe('Login', () => {
  async function signIn(login: string, password: string) {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(Login);
    const element = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    element.querySelectorAll('input').forEach((input, index) => {
      input.value = [login, password][index] ?? '';
      input.dispatchEvent(new Event('input'));
    });
    element.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    return { element, navigate };
  }

  it('rejects invalid credentials', async () => {
    const { element, navigate } = await signIn('admin', 'wrong');

    expect(navigate).not.toHaveBeenCalled();
    expect(element.textContent).toContain('Nieprawidłowy login lub hasło');
  });

  it('navigates to employees after signing in', async () => {
    const { navigate } = await signIn('admin', 'admin');

    expect(navigate).toHaveBeenCalledWith(['/employees']);
  });
});
