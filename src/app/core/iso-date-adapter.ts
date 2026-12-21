import { Injectable, Provider } from '@angular/core';
import {
  DateAdapter,
  MAT_DATE_FORMATS,
  MAT_DATE_LOCALE,
  MatDateFormats,
  NativeDateAdapter,
} from '@angular/material/core';
import { MatDatepickerIntl } from '@angular/material/datepicker';

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_INPUT_FORMAT = { iso: true };

export const ISO_DATE_FORMATS: MatDateFormats = {
  parse: { dateInput: ISO_INPUT_FORMAT },
  display: {
    dateInput: ISO_INPUT_FORMAT,
    monthYearLabel: { year: 'numeric', month: 'short' },
    dateA11yLabel: { year: 'numeric', month: 'long', day: 'numeric' },
    monthYearA11yLabel: { year: 'numeric', month: 'long' },
  },
};

export function parseIsoDate(value: string): Date | null {
  const match = ISO_DATE.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

export function formatIsoDate(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

@Injectable()
export class IsoDateAdapter extends NativeDateAdapter {
  override getFirstDayOfWeek(): number {
    return 1;
  }

  override parse(value: unknown): Date | null {
    if (typeof value === 'string') {
      return value.trim() ? (parseIsoDate(value) ?? new Date(NaN)) : null;
    }
    return super.parse(value);
  }

  override format(date: Date, displayFormat: object): string {
    return displayFormat === ISO_INPUT_FORMAT ? formatIsoDate(date) : super.format(date, displayFormat);
  }
}

function polishDatepickerIntl(): MatDatepickerIntl {
  const intl = new MatDatepickerIntl();
  intl.calendarLabel = 'Kalendarz';
  intl.openCalendarLabel = 'Otwórz kalendarz';
  intl.closeCalendarLabel = 'Zamknij kalendarz';
  intl.prevMonthLabel = 'Poprzedni miesiąc';
  intl.nextMonthLabel = 'Następny miesiąc';
  intl.prevYearLabel = 'Poprzedni rok';
  intl.nextYearLabel = 'Następny rok';
  intl.prevMultiYearLabel = 'Poprzednie 24 lata';
  intl.nextMultiYearLabel = 'Następne 24 lata';
  intl.switchToMonthViewLabel = 'Wybierz datę';
  intl.switchToMultiYearViewLabel = 'Wybierz miesiąc i rok';
  return intl;
}

export const provideIsoDatepicker = (): Provider[] => [
  { provide: MAT_DATE_LOCALE, useValue: 'pl-PL' },
  { provide: DateAdapter, useClass: IsoDateAdapter },
  { provide: MAT_DATE_FORMATS, useValue: ISO_DATE_FORMATS },
  { provide: MatDatepickerIntl, useFactory: polishDatepickerIntl },
];
