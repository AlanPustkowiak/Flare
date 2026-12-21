import { Component, computed, effect, input, model, output, viewChild } from '@angular/core';
import { FormValueControl, transformedValue, ValidationError } from '@angular/forms/signals';
import { ErrorStateMatcher } from '@angular/material/core';
import {
  MatDatepicker,
  MatDatepickerInput,
  MatDatepickerInputEvent,
  MatDatepickerToggle,
} from '@angular/material/datepicker';
import { MatError, MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { formatIsoDate, parseIsoDate, provideIsoDatepicker } from '../core/iso-date-adapter';

@Component({
  selector: 'app-date-field',
  imports: [
    MatFormField,
    MatLabel,
    MatError,
    MatInput,
    MatSuffix,
    MatDatepickerInput,
    MatDatepickerToggle,
    MatDatepicker,
  ],
  providers: [provideIsoDatepicker()],
  templateUrl: './date-field.html',
})
export class DateField implements FormValueControl<string | null> {
  readonly value = model<string | null>(null);
  readonly label = input.required<string>();
  readonly maxDate = input<string>();
  readonly disabled = input(false);
  readonly required = input(false);
  readonly invalid = input(false);
  readonly touched = input(false);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly touch = output();

  protected readonly text = transformedValue(this.value, {
    format: (iso) => iso ?? '',
    parse: (raw) => {
      const trimmed = raw.trim();
      if (!trimmed) return { value: null };
      return parseIsoDate(trimmed)
        ? { value: trimmed }
        : { error: { kind: 'date', message: 'Podaj datę w formacie RRRR-MM-DD' } };
    },
  });

  protected readonly pickerDate = computed(() => {
    const iso = this.value();
    return iso ? parseIsoDate(iso) : null;
  });

  protected readonly maxPickerDate = computed(() => {
    const iso = this.maxDate();
    return iso ? parseIsoDate(iso) : null;
  });

  private readonly matInput = viewChild.required(MatInput);

  protected readonly errorStateMatcher: ErrorStateMatcher = new SignalErrorStateMatcher(
    () => this.invalid() && this.touched(),
  );

  constructor() {
    effect(() => {
      this.invalid();
      this.touched();
      this.matInput().updateErrorState();
    });
  }

  protected onInput(event: Event) {
    this.text.set((event.target as HTMLInputElement).value);
  }

  protected onDateChange(event: MatDatepickerInputEvent<Date>) {
    if (!event.value || Number.isNaN(event.value.getTime())) return;
    this.text.set(formatIsoDate(event.value));
    this.touch.emit();
  }
}

class SignalErrorStateMatcher extends ErrorStateMatcher {
  constructor(private readonly isError: () => boolean) {
    super();
  }

  override isErrorState(): boolean {
    return this.isError();
  }
}
