import { Component, computed, effect, inject, input, linkedSignal, model, signal } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { MatAutocomplete, MatAutocompleteSelectedEvent, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { MatIconButton } from '@angular/material/button';
import { MatOption } from '@angular/material/core';
import { MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { employeeFullName, EmployeeSummary } from '../employee';
import { EmployeeApi } from '../employee-api';

@Component({
  selector: 'app-employee-picker',
  imports: [
    MatFormField,
    MatLabel,
    MatInput,
    MatSuffix,
    MatIconButton,
    MatIcon,
    MatAutocomplete,
    MatAutocompleteTrigger,
    MatOption,
  ],
  templateUrl: './employee-picker.html',
})
export class EmployeePicker implements FormValueControl<EmployeeSummary | null> {
  readonly value = model<EmployeeSummary | null>(null);
  readonly touched = model(false);
  readonly disabled = input(false);
  readonly label = input.required<string>();
  readonly excludeId = input<number>();

  private readonly api = inject(EmployeeApi);
  private readonly opened = signal(false);
  private readonly typedQuery = signal('');
  private readonly debouncedQuery = signal('');

  protected readonly inputText = linkedSignal(() => employeeFullName(this.value()));
  protected readonly results = this.api.search(() => (this.opened() ? this.debouncedQuery() : undefined));
  protected readonly options = computed<EmployeeSummary[]>(() => {
    const excluded = this.excludeId();
    return (this.results.value()?.content ?? [])
      .filter((employee) => employee.id !== excluded)
      .map(({ id, firstName, lastName, jobTitle }) => ({ id, firstName, lastName, jobTitle }));
  });
  protected readonly displayName = (employee: EmployeeSummary | string | null) =>
    typeof employee === 'string' ? employee : employeeFullName(employee);

  constructor() {
    effect((onCleanup) => {
      const term = this.typedQuery();
      if (!term) {
        this.debouncedQuery.set('');
        return;
      }
      const timer = setTimeout(() => {
        this.debouncedQuery.set(term);
        this.opened.set(true);
      }, 250);
      onCleanup(() => {
        clearTimeout(timer);
      });
    });
  }

  protected open() {
    this.opened.set(true);
  }

  protected onInput(event: Event) {
    const text = (event.target as HTMLInputElement).value;
    this.inputText.set(text);
    this.typedQuery.set(text.trim());
    if (!text.trim()) this.value.set(null);
  }

  protected select(event: MatAutocompleteSelectedEvent) {
    const selected: unknown = event.option.value;
    if (!isEmployeeSummary(selected)) return;
    this.opened.set(false);
    this.value.set(selected);
    this.inputText.set(employeeFullName(selected));
    this.typedQuery.set('');
  }

  protected clear(event: Event) {
    event.stopPropagation();
    this.opened.set(false);
    this.value.set(null);
    this.inputText.set('');
    this.typedQuery.set('');
  }

  protected onBlur(panelOpen: boolean) {
    this.touched.set(true);
    if (!panelOpen) this.syncText();
  }

  protected syncText() {
    this.opened.set(false);
    this.inputText.set(employeeFullName(this.value()));
    this.typedQuery.set('');
  }
}

function isEmployeeSummary(value: unknown): value is EmployeeSummary {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'number' &&
    'firstName' in value &&
    typeof value.firstName === 'string' &&
    'lastName' in value &&
    typeof value.lastName === 'string'
  );
}
