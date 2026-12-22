import { beforeEach, describe, expect, it, vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting, TestRequest } from '@angular/common/http/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatPaginatorHarness } from '@angular/material/paginator/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { MatSortHeaderHarness } from '@angular/material/sort/testing';
import { provideRouter } from '@angular/router';
import { Auth } from '../../../core/auth/auth';
import { Page } from '../../../core/page';
import { Employee } from '../employee';
import { employee } from '../employee.fixture';
import EmployeeList from './employee-list';

const page = (content: Employee[], totalElements = content.length): Page<Employee> => ({
  content,
  page: { size: 20, number: 0, totalElements, totalPages: Math.ceil(totalElements / 20) },
});

describe('EmployeeList', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<EmployeeList>;

  const expectList = () => http.expectOne((request) => request.url === '/api/employees');
  const respond = async (action: Promise<void>) => {
    const request = await vi.waitFor(expectList);
    request.flush(page([employee], 45));
    await action;
    return params(request);
  };
  const params = (request: TestRequest) =>
    Object.fromEntries(request.request.params.keys().map((key) => [key, request.request.params.get(key)]));

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(EmployeeList);
    fixture.detectChanges();
    http.expectOne('/api/departments').flush([employee.department]);
    const request = expectList();
    expect(params(request)).toEqual({ query: '', page: '0', size: '20', sort: 'lastName,asc' });
    request.flush(page([employee], 45));
    await fixture.whenStable();
  });

  it('shows employees returned by the API', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Kowalski');
    expect(text).toContain('Jan');
    expect(text).toContain('Na urlopie');
  });

  it('requests the next page and goes back to the first one when a filter changes', async () => {
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const paginator = await loader.getHarness(MatPaginatorHarness);
    expect(await respond(paginator.goToNextPage())).toMatchObject({ page: '1' });

    const status = await loader.getHarnessAtIndex(MatSelectHarness, 0);
    expect(await respond(status.clickOptions({ text: 'Na urlopie' }))).toEqual({
      query: '',
      status: 'ON_LEAVE',
      page: '0',
      size: '20',
      sort: 'lastName,asc',
    });

    const department = await loader.getHarnessAtIndex(MatSelectHarness, 1);
    expect(await respond(department.clickOptions({ text: 'IT' }))).toMatchObject({
      status: 'ON_LEAVE',
      departmentId: '1',
      page: '0',
    });
  });

  it('sorts by the clicked column and goes back to the first page', async () => {
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const paginator = await loader.getHarness(MatPaginatorHarness);
    await respond(paginator.goToNextPage());
    const header = (label: string) => loader.getHarness(MatSortHeaderHarness.with({ label }));

    expect(await respond((await header('Nazwisko')).click())).toMatchObject({ sort: 'lastName,desc', page: '0' });
    expect(await respond((await header('Departament')).click())).toMatchObject({ sort: 'department.name,asc' });
  });

  it('shows write actions only with EMPLOYEES_WRITE permission', async () => {
    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).not.toContain('Dodaj pracownika');
    expect(element.querySelector('[aria-label="Usuń pracownika"]')).toBeNull();

    TestBed.inject(Auth).currentUser.set({
      id: 1,
      firstName: 'Anna',
      roles: ['HR'],
      permissions: ['EMPLOYEES_WRITE'],
      mustChangePassword: false,
    });
    await fixture.whenStable();

    expect(element.textContent).toContain('Dodaj pracownika');
    expect(element.querySelector('[aria-label="Usuń pracownika"]')).not.toBeNull();
  });
});
