import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', loadComponent: () => import('./features/auth/login/login') },
  {
    path: '',
    loadComponent: () => import('./core/shell/shell'),
    children: [
      { path: 'employees', loadChildren: () => import('./features/employees/employees.routes') },
      { path: 'departments', loadChildren: () => import('./features/departments/departments.routes') },
    ],
  },
  { path: '**', redirectTo: 'employees' },
];
