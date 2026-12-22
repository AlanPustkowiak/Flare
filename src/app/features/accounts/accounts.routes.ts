import { Routes } from '@angular/router';
import { permissionGuard } from '../../core/auth/auth-guard';
import { providePolishPaginator } from '../../core/paginator-intl';

export default [
  { path: '', loadComponent: () => import('./account-list/account-list'), providers: [providePolishPaginator()] },
  {
    path: 'new',
    canActivate: [permissionGuard('ACCOUNTS_MANAGE')],
    loadComponent: () => import('./account-create/account-create'),
  },
  {
    path: ':id',
    canActivate: [permissionGuard('ACCOUNTS_MANAGE')],
    loadComponent: () => import('./account-edit/account-edit'),
  },
] satisfies Routes;
