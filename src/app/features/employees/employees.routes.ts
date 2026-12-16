import { Routes } from '@angular/router';

export default [
  { path: '', loadComponent: () => import('./employee-list/employee-list') },
  { path: 'new', loadComponent: () => import('./employee-form/employee-form') },
  { path: ':id', loadComponent: () => import('./employee-form/employee-form') },
] satisfies Routes;
