import { describe, expect, it } from 'vitest';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { MatDatepickerInputHarness } from '@angular/material/datepicker/testing';
import { DateField } from './date-field';

@Component({
  imports: [FormRoot, FormField, DateField],
  template: `
    <form [formRoot]="form">
      <app-date-field label="Data zatrudnienia" [formField]="form.hireDate" />
    </form>
  `,
})
class DateHost {
  readonly model = signal<{ hireDate: string | null }>({ hireDate: '2025-03-01' });
  readonly form = form(this.model, (data) => {
    required(data.hireDate, { message: 'Podaj datę zatrudnienia' });
  });
}

describe('DateField', () => {
  it('supports calendar selection and manual yyyy-MM-dd input with validation', async () => {
    TestBed.configureTestingModule({});
    const fixture = TestBed.createComponent(DateHost);
    fixture.detectChanges();
    await fixture.whenStable();

    const loader = TestbedHarnessEnvironment.loader(fixture);
    const input = await loader.getHarness(MatDatepickerInputHarness);
    expect(await input.getValue()).toBe('2025-03-01');

    await input.openCalendar();
    const calendar = await input.getCalendar();
    await calendar.selectCell({ text: '15' });
    expect(fixture.componentInstance.model().hireDate).toBe('2025-03-15');
    expect(await input.getValue()).toBe('2025-03-15');

    await input.setValue('2026-07-04');
    expect(fixture.componentInstance.model().hireDate).toBe('2026-07-04');

    await input.setValue('2026-99-99');
    await input.blur();
    fixture.detectChanges();
    expect(fixture.componentInstance.form.hireDate().invalid()).toBe(true);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Podaj datę w formacie RRRR-MM-DD');

    await input.setValue('');
    await input.blur();
    fixture.detectChanges();
    expect(fixture.componentInstance.model().hireDate).toBeNull();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Podaj datę zatrudnienia');
  });
});
