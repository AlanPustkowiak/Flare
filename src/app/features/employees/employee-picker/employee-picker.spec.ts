import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestKey } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { form, FormField } from '@angular/forms/signals';
import { MatAutocompleteHarness } from '@angular/material/autocomplete/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { Page } from '../../../core/page';
import { Employee, EmployeeSummary } from '../employee';
import { employee } from '../employee.fixture';
import { EmployeePicker } from './employee-picker';

@Component({
  imports: [FormField, EmployeePicker],
  template: `<app-employee-picker label="Przełożony" [excludeId]="excludeId()" [formField]="form.manager" />`,
})
class PickerHost {
  readonly excludeId = signal<number | undefined>(undefined);
  readonly model = signal<{ manager: EmployeeSummary | null }>({ manager: null });
  readonly form = form(this.model);
}

const page = (content: Employee[]): Page<Employee> => ({
  content,
  page: { size: 10, number: 0, totalElements: content.length, totalPages: 1 },
});

const anna: Employee = {
  ...employee,
  id: 2,
  firstName: 'Anna',
  lastName: 'Nowak',
  jobTitle: 'Manager',
};

describe('EmployeePicker', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<PickerHost>;

  const respond = async (query: string, content: Employee[], action: Promise<void>) => {
    const request = await vi.waitFor(() =>
      http.expectOne((req) => req.url === '/api/employees' && req.params.get('query') === query),
    );
    expect(request.request.params.get('size')).toBe('10');
    request.flush(page(content));
    await action;
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PickerHost);
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
  });

  it('does not fetch employees until focused, excludes the given id and selects an option', async () => {
    fixture.componentInstance.excludeId.set(1);
    fixture.detectChanges();
    http.expectNone((request) => request.url === '/api/employees');

    const loader = TestbedHarnessEnvironment.loader(fixture);
    const autocomplete = await loader.getHarness(MatAutocompleteHarness);
    await respond('', [employee, anna], autocomplete.focus());

    const options = await autocomplete.getOptions();
    expect(await Promise.all(options.map((option) => option.getText()))).toEqual(['Anna Nowak · Manager']);

    await autocomplete.selectOption({ text: /Anna Nowak/ });
    expect(fixture.componentInstance.model().manager).toEqual({
      id: 2,
      firstName: 'Anna',
      lastName: 'Nowak',
      jobTitle: 'Manager',
    });
    expect(await autocomplete.getValue()).toBe('Anna Nowak');
  });

  it('debounces typed search queries, clears via the suffix button and reverts unmatched text', async () => {
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const autocomplete = await loader.getHarness(MatAutocompleteHarness);
    await respond('', [], autocomplete.focus());
    await respond('Now', [anna], autocomplete.enterText('Now'));

    await autocomplete.selectOption({ text: /Anna Nowak/ });
    expect(fixture.componentInstance.model().manager?.id).toBe(2);

    const typeUnmatched = autocomplete.enterText('xyz');
    (await vi.waitFor(() => http.expectOne((req) => req.params.get('query') === ''))).flush(page([anna]));
    (await vi.waitFor(() => http.expectOne((req) => req.params.get('query') === 'Anna Nowakxyz'))).flush(page([]));
    await typeUnmatched;
    await (await autocomplete.host()).sendKeys(TestKey.ESCAPE);
    expect(await autocomplete.getValue()).toBe('Anna Nowak');
    expect(fixture.componentInstance.model().manager?.id).toBe(2);

    const clear = await loader.getHarness(MatButtonHarness.with({ selector: '[aria-label="Wyczyść"]' }));
    await clear.click();
    expect(fixture.componentInstance.model().manager).toBeNull();
    expect(await autocomplete.getValue()).toBe('');
  });
});
