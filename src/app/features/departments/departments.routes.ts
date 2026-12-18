import { Routes } from '@angular/router';

export default [
  { path: '', loadComponent: () => import('./department-list/department-list') },
  { path: 'new', loadComponent: () => import('./department-form/department-form') },
  { path: ':id', loadComponent: () => import('./department-form/department-form') },
] satisfies Routes;
