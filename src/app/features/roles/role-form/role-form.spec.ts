import { describe, expect, it, vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatCheckboxHarness } from '@angular/material/checkbox/testing';
import { provideRouter, Router } from '@angular/router';
import RoleForm from './role-form';

const permissionsCatalog = [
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
];

describe('RoleForm', () => {
  it('updates a custom role with toggled permissions, refreshes auth, and returns to the list', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const http = TestBed.inject(HttpTestingController);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(RoleForm);
    fixture.componentRef.setInput('id', '4');
    fixture.detectChanges();

    http.expectOne('/api/roles/4').flush({
      id: 4,
      name: 'Rekruter',
      description: 'Obsługa rekrutacji',
      systemAdmin: false,
      permissions: ['EMPLOYEES_READ_ALL'],
      accountCount: 0,
    });
    http.expectOne('/api/permissions').flush(permissionsCatalog);
    await fixture.whenStable();

    const loader = TestbedHarnessEnvironment.loader(fixture);
    const rolesManageCheckbox = await loader.getHarness(MatCheckboxHarness.with({ label: /Zarządzanie rolami/ }));
    expect(await rolesManageCheckbox.isChecked()).toBe(false);
    await rolesManageCheckbox.check();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Edytuj rolę');
    element.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const saveRequest = http.expectOne({ method: 'PUT', url: '/api/roles/4' });
    expect(saveRequest.request.body).toEqual({
      id: 4,
      name: 'Rekruter',
      description: 'Obsługa rekrutacji',
      permissions: ['EMPLOYEES_READ_ALL', 'ROLES_MANAGE'],
    });
    saveRequest.flush({
      id: 4,
      name: 'Rekruter',
      description: 'Obsługa rekrutacji',
      systemAdmin: false,
      permissions: ['EMPLOYEES_READ_ALL', 'ROLES_MANAGE'],
      accountCount: 0,
    });
    (await vi.waitFor(() => http.expectOne('/api/auth/me'))).flush({
      id: 1,
      firstName: 'Administrator',
      roles: ['Administrator'],
      permissions: ['ROLES_MANAGE'],
      mustChangePassword: false,
    });
    await vi.waitFor(() => {
      expect(navigate).toHaveBeenCalledWith(['/roles']);
    });
  });

  it('displays the system admin role in read-only mode without a submit button', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(RoleForm);
    fixture.componentRef.setInput('id', '1');
    fixture.detectChanges();

    http.expectOne('/api/roles/1').flush({
      id: 1,
      name: 'Administrator',
      description: 'Pełny dostęp',
      systemAdmin: true,
      permissions: ['EMPLOYEES_READ_ALL', 'ROLES_MANAGE'],
      accountCount: 1,
    });
    http.expectOne('/api/permissions').flush(permissionsCatalog);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Rola systemowa');
    expect(element.querySelector('button[type="submit"]')).toBeNull();
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const checkboxes = await loader.getAllHarnesses(MatCheckboxHarness);
    for (const checkbox of checkboxes) {
      expect(await checkbox.isDisabled()).toBe(true);
      expect(await checkbox.isChecked()).toBe(true);
    }
  });
});
