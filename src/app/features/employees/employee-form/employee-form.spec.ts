import { beforeEach, describe, expect, it, vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatDatepickerInputHarness } from '@angular/material/datepicker/testing';
import { provideRouter, Router } from '@angular/router';
import { employee } from '../employee.fixture';
import EmployeeForm from './employee-form';

describe('EmployeeForm', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function render(id?: string) {
    const fixture = TestBed.createComponent(EmployeeForm);
    if (id) fixture.componentRef.setInput('id', id);
    fixture.detectChanges();
    http.expectOne('/api/departments').flush([employee.department]);
    if (id) http.expectOne(`/api/employees/${id}`).flush(employee);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const submit = async () => {
      element.querySelector('form')?.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    return { fixture, element, submit };
  }

  it('shows validation errors and sends nothing when the form is invalid', async () => {
    const { element, submit } = await render();

    await submit();

    http.expectNone('/api/employees');
    expect(element.textContent).toContain('Podaj imię');
    expect(element.textContent).toContain('Podaj nazwisko');
    expect(element.textContent).toContain('Wybierz departament');
  });

  it('updates an existing employee including optional dateOfBirth and rejects future birth dates', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const { fixture, element, submit } = await render('1');
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const birthDate = await loader.getHarnessAtIndex(MatDatepickerInputHarness, 0);

    await birthDate.setValue('2099-01-01');
    await submit();
    http.expectNone({ method: 'PUT', url: '/api/employees/1' });
    expect(element.textContent).toContain('Data urodzenia musi być w przeszłości');

    await birthDate.setValue('1992-08-14');
    await submit();
    const request = http.expectOne({ method: 'PUT', url: '/api/employees/1' });
    expect(request.request.body).toMatchObject({
      firstName: 'Jan',
      lastName: 'Kowalski',
      phone: '',
      dateOfBirth: '1992-08-14',
      hireDate: '2025-03-01',
      department: { id: 1 },
    });
    request.flush(employee);
    await vi.waitFor(() => {
      expect(navigate).toHaveBeenCalledWith(['/employees']);
    });
  });
});
