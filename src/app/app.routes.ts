import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth-guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/login/login') },
  {
    path: '',
    loadComponent: () => import('./core/shell/shell'),
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./features/home/home') },
      { path: 'employees', loadChildren: () => import('./features/employees/employees.routes') },
      { path: 'departments', loadChildren: () => import('./features/departments/departments.routes') },
      { path: 'change-password', loadComponent: () => import('./features/auth/change-password/change-password') },
    ],
  },
  { path: '**', redirectTo: '' },
];
