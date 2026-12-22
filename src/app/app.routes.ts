import { Routes } from '@angular/router';
import { authGuard, permissionGuard } from './core/auth/auth-guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/login/login') },
  {
    path: '',
    loadComponent: () => import('./core/shell/shell'),
    canActivate: [authGuard],
    canActivateChild: [authGuard],
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./features/home/home') },
      {
        path: 'employees',
        canActivate: [permissionGuard('EMPLOYEES_READ_ALL', 'EMPLOYEES_WRITE')],
        loadChildren: () => import('./features/employees/employees.routes'),
      },
      {
        path: 'departments',
        canActivate: [permissionGuard('EMPLOYEES_READ_ALL', 'EMPLOYEES_WRITE', 'DEPARTMENTS_WRITE')],
        loadChildren: () => import('./features/departments/departments.routes'),
      },
      {
        path: 'accounts',
        canActivate: [permissionGuard('ACCOUNTS_MANAGE', 'PASSWORDS_RESET')],
        loadChildren: () => import('./features/accounts/accounts.routes'),
      },
      {
        path: 'roles',
        canActivate: [permissionGuard('ROLES_MANAGE')],
        loadChildren: () => import('./features/roles/roles.routes'),
      },
      { path: 'change-password', loadComponent: () => import('./features/auth/change-password/change-password') },
    ],
  },
  { path: '**', redirectTo: '' },
];
