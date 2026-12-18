import { Routes } from '@angular/router';
import { providePolishPaginator } from '../../core/paginator-intl';

export default [
  { path: '', loadComponent: () => import('./employee-list/employee-list'), providers: [providePolishPaginator()] },
  { path: 'new', loadComponent: () => import('./employee-form/employee-form') },
  { path: ':id', loadComponent: () => import('./employee-form/employee-form') },
] satisfies Routes;
