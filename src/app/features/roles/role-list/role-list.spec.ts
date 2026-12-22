import { describe, expect, it, vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { provideRouter } from '@angular/router';
import RoleList from './role-list';

describe('RoleList', () => {
  it('renders roles with permission labels, protects system admin, and deletes an unused custom role', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(RoleList);
    fixture.detectChanges();

    http.expectOne('/api/roles').flush([
      {
        id: 1,
        name: 'Administrator',
        description: 'Pełny dostęp',
        systemAdmin: true,
        permissions: ['ROLES_MANAGE'],
        accountCount: 1,
      },
      {
        id: 2,
        name: 'Rekruter',
        description: null,
        systemAdmin: false,
        permissions: ['EMPLOYEES_READ_ALL'],
        accountCount: 0,
      },
    ]);
    http.expectOne('/api/permissions').flush([
      {
        code: 'EMPLOYEES_READ_ALL',
        group: 'HR',
        label: 'Podgląd wszystkich pracowników',
        description: 'Dostęp do listy pracowników',
      },
      {
        code: 'ROLES_MANAGE',
        group: 'Administracja',
        label: 'Zarządzanie rolami',
        description: 'Tworzenie i edycja ról',
      },
    ]);
    await fixture.whenStable();

    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Rola systemowa');
    expect(text).toContain('Podgląd wszystkich pracowników');
    expect(text).toContain('Przypisane konta: 1');

    const loader = TestbedHarnessEnvironment.loader(fixture);
    const deleteButtons = await loader.getAllHarnesses(MatButtonHarness.with({ selector: '[aria-label="Usuń rolę"]' }));
    expect(deleteButtons).toHaveLength(1);
    await (await loader.getHarness(MatButtonHarness.with({ selector: '[aria-label="Usuń rolę"]' }))).click();

    const dialog = await TestbedHarnessEnvironment.documentRootLoader(fixture).getHarness(MatDialogHarness);
    expect(await dialog.getText()).toContain('Usunąć rolę Rekruter?');
    await (await dialog.getHarness(MatButtonHarness.with({ text: 'Usuń' }))).click();

    const deleteRequest = await vi.waitFor(() => http.expectOne({ method: 'DELETE', url: '/api/roles/2' }));
    deleteRequest.flush(null, { status: 204, statusText: 'No Content' });
    await vi.waitFor(() => http.expectOne('/api/roles'));
  });
});
