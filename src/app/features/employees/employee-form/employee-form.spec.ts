import { beforeEach, describe, expect, it, vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { employee } from '../employee.fixture';
import EmployeeForm from './employee-form';

describe('EmployeeForm', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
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
    return { element, submit };
  }

  it('shows validation errors and sends nothing when the form is invalid', async () => {
    const { element, submit } = await render();

    await submit();

    http.expectNone('/api/employees');
    expect(element.textContent).toContain('Podaj imię');
    expect(element.textContent).toContain('Podaj nazwisko');
    expect(element.textContent).toContain('Wybierz departament');
  });

  it('updates an existing employee and returns to the list', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const { submit } = await render('1');

    await submit();
    const request = http.expectOne({ method: 'PUT', url: '/api/employees/1' });
    expect(request.request.body).toMatchObject({
      firstName: 'Jan',
      lastName: 'Kowalski',
      phone: '',
      department: { id: 1 },
    });
    request.flush(employee);
    await vi.waitFor(() => {
      expect(navigate).toHaveBeenCalledWith(['/employees']);
    });
  });
});
