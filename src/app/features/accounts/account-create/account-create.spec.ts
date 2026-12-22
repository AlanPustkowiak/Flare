import { describe, expect, it, vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatAutocompleteHarness } from '@angular/material/autocomplete/testing';
import { MatCheckboxHarness } from '@angular/material/checkbox/testing';
import { provideRouter, Router } from '@angular/router';
import AccountCreate from './account-create';

describe('AccountCreate', () => {
  it('creates an employee account with multiple roles and temporary password', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const http = TestBed.inject(HttpTestingController);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(AccountCreate);
    fixture.detectChanges();

    http.expectOne('/api/roles').flush([
      { id: 2, name: 'HR', description: 'Dział HR', systemAdmin: false, permissions: [], accountCount: 0 },
      { id: 3, name: 'Menedżer', description: null, systemAdmin: false, permissions: [], accountCount: 0 },
    ]);
    await fixture.whenStable();

    const loader = TestbedHarnessEnvironment.loader(fixture);
    const autocomplete = await loader.getHarness(MatAutocompleteHarness);
    const focus = autocomplete.focus();
    (await vi.waitFor(() => http.expectOne((request) => request.url === '/api/accounts/available-employees'))).flush([
      { id: 15, firstName: 'Anna', lastName: 'Nowak', email: 'anna@flare.pl', jobTitle: 'HR' },
    ]);
    await focus;
    await autocomplete.selectOption({ text: /Anna Nowak/ });

    await (await loader.getHarness(MatCheckboxHarness.with({ label: /HR/ }))).check();
    await (await loader.getHarness(MatCheckboxHarness.with({ label: /Menedżer/ }))).check();

    const element = fixture.nativeElement as HTMLElement;
    const passwordInput = element.querySelector<HTMLInputElement>('input[autocomplete="new-password"]');
    if (passwordInput) {
      passwordInput.value = 'haslo-tymczasowe-123';
      passwordInput.dispatchEvent(new Event('input'));
    }
    element.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const createRequest = http.expectOne({ method: 'POST', url: '/api/accounts' });
    expect(createRequest.request.body).toEqual({
      employeeId: 15,
      roleIds: [2, 3],
      temporaryPassword: 'haslo-tymczasowe-123',
    });
    createRequest.flush({
      id: 9,
      employee: { id: 15, firstName: 'Anna', lastName: 'Nowak', jobTitle: 'HR' },
      email: 'anna@flare.pl',
      roles: [
        { id: 2, name: 'HR', systemAdmin: false },
        { id: 3, name: 'Menedżer', systemAdmin: false },
      ],
      enabled: true,
      mustChangePassword: true,
      locked: false,
      lastLoginAt: null,
    });
    await vi.waitFor(() => {
      expect(navigate).toHaveBeenCalledWith(['/accounts']);
    });
  });
});
