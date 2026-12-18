import { Provider } from '@angular/core';
import { MatPaginatorIntl } from '@angular/material/paginator';

// Provided in lazy routes, not in app.config: importing the paginator there adds ~85 kB to the initial bundle.
export const providePolishPaginator = (): Provider => ({ provide: MatPaginatorIntl, useFactory: polishPaginatorIntl });

export function polishPaginatorIntl() {
  const intl = new MatPaginatorIntl();
  intl.itemsPerPageLabel = 'Na stronie:';
  intl.firstPageLabel = 'Pierwsza strona';
  intl.previousPageLabel = 'Poprzednia strona';
  intl.nextPageLabel = 'Następna strona';
  intl.lastPageLabel = 'Ostatnia strona';
  intl.getRangeLabel = (page, pageSize, length) => {
    if (length === 0) return '0 z 0';
    const start = page * pageSize;
    return `${String(start + 1)}–${String(Math.min(start + pageSize, length))} z ${String(length)}`;
  };
  return intl;
}
