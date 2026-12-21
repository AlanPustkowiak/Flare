import { describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { DateAdapter } from '@angular/material/core';
import { formatIsoDate, ISO_DATE_FORMATS, parseIsoDate, provideIsoDatepicker } from './iso-date-adapter';

describe('IsoDateAdapter', () => {
  it('parses and formats strict yyyy-MM-dd dates and starts weeks on Monday', () => {
    TestBed.configureTestingModule({ providers: [provideIsoDatepicker()] });
    const adapter = TestBed.inject<DateAdapter<Date>>(DateAdapter);

    expect(adapter.getFirstDayOfWeek()).toBe(1);
    const parsed = adapter.parse('2026-05-09', ISO_DATE_FORMATS.parse.dateInput);
    expect(parsed).toEqual(new Date(2026, 4, 9));
    expect(adapter.format(new Date(2026, 4, 9), ISO_DATE_FORMATS.display.dateInput)).toBe('2026-05-09');
    expect(adapter.parse('', ISO_DATE_FORMATS.parse.dateInput)).toBeNull();
    expect(Number.isNaN(adapter.parse('2026-02-30', ISO_DATE_FORMATS.parse.dateInput)?.getTime())).toBe(true);
    expect(Number.isNaN(adapter.parse('05/09/2026', ISO_DATE_FORMATS.parse.dateInput)?.getTime())).toBe(true);
  });

  it('rejects calendar overflows in parseIsoDate and pads zeros in formatIsoDate', () => {
    expect(parseIsoDate('2024-02-29')).not.toBeNull();
    expect(parseIsoDate('2025-02-29')).toBeNull();
    expect(formatIsoDate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});
