import { describe, expect, it } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { employee } from '../employee.fixture';
import EmployeeList from './employee-list';

describe('EmployeeList', () => {
  it('shows employees returned by the API', async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])] });
    const fixture = TestBed.createComponent(EmployeeList);
    fixture.detectChanges();

    TestBed.inject(HttpTestingController).expectOne('/api/employees/search?query=').flush([employee]);
    await fixture.whenStable();

    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Jan Kowalski');
    expect(text).toContain('Na urlopie');
  });
});
