import { Routes } from '@angular/router';
import { permissionGuard } from '../../core/auth/auth-guard';
import { providePolishPaginator } from '../../core/paginator-intl';

export default [
  { path: '', loadComponent: () => import('./employee-list/employee-list'), providers: [providePolishPaginator()] },
  {
    path: 'new',
    canActivate: [permissionGuard('EMPLOYEES_WRITE')],
    loadComponent: () => import('./employee-form/employee-form'),
  },
  {
    path: ':id',
    canActivate: [permissionGuard('EMPLOYEES_WRITE')],
    loadComponent: () => import('./employee-form/employee-form'),
  },
] satisfies Routes;
