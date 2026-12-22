import { Routes } from '@angular/router';
import { permissionGuard } from '../../core/auth/auth-guard';

export default [
  { path: '', loadComponent: () => import('./department-list/department-list') },
  {
    path: 'new',
    canActivate: [permissionGuard('DEPARTMENTS_WRITE')],
    loadComponent: () => import('./department-form/department-form'),
  },
  {
    path: ':id',
    canActivate: [permissionGuard('DEPARTMENTS_WRITE')],
    loadComponent: () => import('./department-form/department-form'),
  },
] satisfies Routes;
