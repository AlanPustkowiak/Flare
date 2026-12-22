import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth, Permission } from './auth';

export const authGuard: CanActivateFn = (_route, state) => {
  const user = inject(Auth).currentUser();
  const router = inject(Router);
  if (!user) return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  if (user.mustChangePassword && state.url !== '/change-password') return router.createUrlTree(['/change-password']);
  return true;
};

export const permissionGuard =
  (...permissions: Permission[]): CanActivateFn =>
  () =>
    inject(Auth).hasAnyPermission(...permissions) ? true : inject(Router).createUrlTree(['/']);
