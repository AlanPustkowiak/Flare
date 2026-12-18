import { describe, expect, it } from 'vitest';
import { polishPaginatorIntl } from './paginator-intl';

describe('polishPaginatorIntl', () => {
  it.each([
    [0, 20, 0, '0 z 0'],
    [0, 20, 45, '1–20 z 45'],
    [2, 20, 45, '41–45 z 45'],
  ])('labels page %i of size %i with %i items as "%s"', (page, size, length, label) => {
    expect(polishPaginatorIntl().getRangeLabel(page, size, length)).toBe(label);
  });
});
