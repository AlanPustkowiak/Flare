import { describe, expect, it, vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import DepartmentForm from './department-form';

describe('DepartmentForm', () => {
  it('updates an existing department and returns to the list', async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    const http = TestBed.inject(HttpTestingController);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(DepartmentForm);
    fixture.componentRef.setInput('id', '7');
    fixture.detectChanges();
    http.expectOne('/api/departments/7').flush({
      id: 7,
      name: 'IT',
      description: null,
      head: { id: 2, firstName: 'Anna', lastName: 'Nowak', jobTitle: 'Dyrektor' },
    });
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Edytuj departament');
    element.querySelector('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const request = http.expectOne({ method: 'PUT', url: '/api/departments/7' });
    expect(request.request.body).toEqual({
      id: 7,
      name: 'IT',
      description: '',
      head: { id: 2, firstName: 'Anna', lastName: 'Nowak', jobTitle: 'Dyrektor' },
    });
    request.flush({ id: 7, name: 'IT', description: null, head: null });
    await vi.waitFor(() => {
      expect(navigate).toHaveBeenCalledWith(['/departments']);
    });
  });
});
