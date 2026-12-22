import { describe, expect, it, vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { provideRouter } from '@angular/router';
import { Auth } from '../../../core/auth/auth';
import DepartmentList from './department-list';

describe('DepartmentList', () => {
  it('deletes a department after confirmation and reloads the list', async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    TestBed.inject(Auth).currentUser.set({
      id: 1,
      firstName: 'Anna',
      roles: ['HR'],
      permissions: ['DEPARTMENTS_WRITE'],
      mustChangePassword: false,
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(DepartmentList);
    fixture.detectChanges();
    http.expectOne('/api/departments').flush([
      {
        id: 3,
        name: 'IT',
        description: null,
        head: { id: 2, firstName: 'Anna', lastName: 'Nowak', jobTitle: 'Dyrektor' },
      },
    ]);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Kierownik: Anna Nowak');

    const loader = TestbedHarnessEnvironment.loader(fixture);
    await (await loader.getHarness(MatButtonHarness.with({ selector: '[aria-label="Usuń departament"]' }))).click();
    const dialog = await TestbedHarnessEnvironment.documentRootLoader(fixture).getHarness(MatDialogHarness);
    expect(await dialog.getText()).toContain('Usunąć departament IT?');
    await (await dialog.getHarness(MatButtonHarness.with({ text: 'Usuń' }))).click();

    const request = await vi.waitFor(() => http.expectOne({ method: 'DELETE', url: '/api/departments/3' }));
    request.flush(null, { status: 204, statusText: 'No Content' });
    await vi.waitFor(() => http.expectOne('/api/departments'));
  });

  it('hides write actions without DEPARTMENTS_WRITE permission', async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    TestBed.inject(Auth).currentUser.set({
      id: 2,
      firstName: 'Jan',
      roles: ['Pracownik'],
      permissions: [],
      mustChangePassword: false,
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(DepartmentList);
    fixture.detectChanges();
    http.expectOne('/api/departments').flush([{ id: 3, name: 'IT', description: null, head: null }]);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('IT');
    expect(element.textContent).not.toContain('Dodaj departament');
    expect(element.querySelector('a')).toBeNull();
    expect(element.querySelector('[aria-label="Usuń departament"]')).toBeNull();
  });
});
