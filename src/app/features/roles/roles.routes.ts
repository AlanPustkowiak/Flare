import { Routes } from '@angular/router';

export default [
  { path: '', loadComponent: () => import('./role-list/role-list') },
  { path: 'new', loadComponent: () => import('./role-form/role-form') },
  { path: ':id', loadComponent: () => import('./role-form/role-form') },
] satisfies Routes;
