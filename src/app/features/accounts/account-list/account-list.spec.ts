import { describe, expect, it, vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { provideRouter } from '@angular/router';
import { Auth } from '../../../core/auth/auth';
import AccountList from './account-list';

describe('AccountList', () => {
  it('lists accounts, hides manage actions without ACCOUNTS_MANAGE, and resets another user password', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    TestBed.inject(Auth).currentUser.set({
      id: 1,
      firstName: 'Administrator',
      roles: ['Wsparcie'],
      permissions: ['PASSWORDS_RESET'],
      mustChangePassword: false,
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(AccountList);
    fixture.detectChanges();

    http
      .expectOne('/api/roles')
      .flush([{ id: 1, name: 'Pracownik', description: null, systemAdmin: false, permissions: [], accountCount: 1 }]);
    http
      .expectOne((request) => request.url === '/api/accounts')
      .flush({
        content: [
          {
            id: 1,
            employee: null,
            email: 'admin@flare.pl',
            roles: [{ id: 1, name: 'Administrator', systemAdmin: true }],
            enabled: true,
            mustChangePassword: false,
            locked: false,
            lastLoginAt: null,
          },
          {
            id: 2,
            employee: { id: 10, firstName: 'Jan', lastName: 'Kowalski', jobTitle: 'Tester' },
            email: 'jan@flare.pl',
            roles: [{ id: 2, name: 'Pracownik', systemAdmin: false }],
            enabled: true,
            mustChangePassword: false,
            locked: true,
            lastLoginAt: '2026-12-20T10:30:00Z',
          },
        ],
        page: { size: 20, number: 0, totalElements: 2, totalPages: 1 },
      });
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Administrator (konto techniczne)');
    expect(element.textContent).toContain('Jan Kowalski');
    expect(element.textContent).toContain('Zablokowane');
    expect(element.textContent).not.toContain('Dodaj konto');

    const loader = TestbedHarnessEnvironment.loader(fixture);
    const resetButtons = await loader.getAllHarnesses(
      MatButtonHarness.with({ selector: '[aria-label="Resetuj hasło"]' }),
    );
    expect(resetButtons).toHaveLength(1);
    await (await loader.getHarness(MatButtonHarness.with({ selector: '[aria-label="Resetuj hasło"]' }))).click();

    const rootLoader = TestbedHarnessEnvironment.documentRootLoader(fixture);
    const dialog = await rootLoader.getHarness(MatDialogHarness);
    expect(await dialog.getText()).toContain('jan@flare.pl');
    const dialogElement = document.querySelector('app-reset-password-dialog');
    const input = dialogElement?.querySelector('input');
    if (input) {
      input.value = 'nowe-haslo-tymczasowe';
      input.dispatchEvent(new Event('input'));
    }
    dialogElement?.querySelector('form')?.dispatchEvent(new Event('submit'));

    const resetRequest = await vi.waitFor(() => http.expectOne({ method: 'PUT', url: '/api/accounts/2/password' }));
    expect(resetRequest.request.body).toEqual({ temporaryPassword: 'nowe-haslo-tymczasowe' });
    resetRequest.flush(null, { status: 204, statusText: 'No Content' });
    await vi.waitFor(() => http.expectOne((request) => request.url === '/api/accounts'));
  });
});
