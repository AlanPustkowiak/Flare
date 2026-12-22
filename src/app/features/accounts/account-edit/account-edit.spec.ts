import { describe, expect, it, vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatCheckboxHarness } from '@angular/material/checkbox/testing';
import { MatSlideToggleHarness } from '@angular/material/slide-toggle/testing';
import { provideRouter, Router } from '@angular/router';
import { Auth } from '../../../core/auth/auth';
import AccountEdit from './account-edit';

const rolesList = [
  { id: 1, name: 'Administrator', description: null, systemAdmin: true, permissions: [], accountCount: 1 },
  { id: 2, name: 'HR', description: null, systemAdmin: false, permissions: [], accountCount: 1 },
];

describe('AccountEdit', () => {
  it('updates roles and enabled status for another account', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    TestBed.inject(Auth).currentUser.set({
      id: 1,
      firstName: 'Administrator',
      roles: ['Administrator'],
      permissions: ['ACCOUNTS_MANAGE'],
      mustChangePassword: false,
    });
    const http = TestBed.inject(HttpTestingController);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(AccountEdit);
    fixture.componentRef.setInput('id', '5');
    fixture.detectChanges();

    http.expectOne('/api/accounts/5').flush({
      id: 5,
      employee: { id: 20, firstName: 'Jan', lastName: 'Kowalski', jobTitle: 'Tester' },
      email: 'jan@flare.pl',
      roles: [{ id: 2, name: 'HR', systemAdmin: false }],
      enabled: true,
      mustChangePassword: false,
      locked: false,
      lastLoginAt: null,
    });
    http.expectOne('/api/roles').flush(rolesList);
    await fixture.whenStable();

    const loader = TestbedHarnessEnvironment.loader(fixture);
    const toggle = await loader.getHarness(MatSlideToggleHarness);
    expect(await toggle.isDisabled()).toBe(false);
    await toggle.uncheck();
    await (await loader.getHarness(MatCheckboxHarness.with({ label: /Administrator/ }))).check();

    (fixture.nativeElement as HTMLElement).querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const updateRequest = http.expectOne({ method: 'PUT', url: '/api/accounts/5' });
    expect(updateRequest.request.body).toEqual({ roleIds: [2, 1], enabled: false });
    updateRequest.flush({
      id: 5,
      employee: { id: 20, firstName: 'Jan', lastName: 'Kowalski', jobTitle: 'Tester' },
      email: 'jan@flare.pl',
      roles: [
        { id: 1, name: 'Administrator', systemAdmin: true },
        { id: 2, name: 'HR', systemAdmin: false },
      ],
      enabled: false,
      mustChangePassword: false,
      locked: false,
      lastLoginAt: null,
    });
    await vi.waitFor(() => {
      expect(navigate).toHaveBeenCalledWith(['/accounts']);
    });
  });

  it('disables the active toggle when editing own account', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    TestBed.inject(Auth).currentUser.set({
      id: 1,
      firstName: 'Administrator',
      roles: ['Administrator'],
      permissions: ['ACCOUNTS_MANAGE'],
      mustChangePassword: false,
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(AccountEdit);
    fixture.componentRef.setInput('id', '1');
    fixture.detectChanges();

    http.expectOne('/api/accounts/1').flush({
      id: 1,
      employee: null,
      email: 'admin@flare.pl',
      roles: [{ id: 1, name: 'Administrator', systemAdmin: true }],
      enabled: true,
      mustChangePassword: false,
      locked: false,
      lastLoginAt: null,
    });
    http.expectOne('/api/roles').flush(rolesList);
    await fixture.whenStable();

    const loader = TestbedHarnessEnvironment.loader(fixture);
    const toggle = await loader.getHarness(MatSlideToggleHarness);
    expect(await toggle.isDisabled()).toBe(true);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Nie możesz dezaktywować własnego konta');
  });
});
