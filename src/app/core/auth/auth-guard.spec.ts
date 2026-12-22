import { describe, expect, it } from 'vitest';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Auth } from './auth';
import { authGuard, permissionGuard } from './auth-guard';

@Component({ template: '' })
class Blank {}

describe('authGuard', () => {
  function setUp() {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: Blank },
          { path: 'login', component: Blank },
          { path: 'employees', component: Blank, canActivate: [authGuard] },
          { path: 'roles', component: Blank, canActivate: [authGuard, permissionGuard('ROLES_MANAGE')] },
          { path: 'change-password', component: Blank, canActivate: [authGuard] },
        ]),
      ],
    });
    return TestBed.inject(Router);
  }

  it('sends a logged out user to the login page and remembers where they were going', async () => {
    const router = setUp();

    await router.navigateByUrl('/employees?status=ACTIVE');

    expect(router.url).toBe('/login?returnUrl=%2Femployees%3Fstatus%3DACTIVE');
  });

  it('lets a logged in user through', async () => {
    const router = setUp();
    TestBed.inject(Auth).currentUser.set({
      id: 1,
      firstName: 'Jan',
      roles: ['Pracownik'],
      permissions: [],
      mustChangePassword: false,
    });

    await router.navigateByUrl('/employees');

    expect(router.url).toBe('/employees');
  });

  it('keeps a user with a temporary password on the password change', async () => {
    const router = setUp();
    TestBed.inject(Auth).currentUser.set({
      id: 1,
      firstName: 'Jan',
      roles: ['Pracownik'],
      permissions: [],
      mustChangePassword: true,
    });

    await router.navigateByUrl('/employees');
    expect(router.url).toBe('/change-password');

    await router.navigateByUrl('/change-password');
    expect(router.url).toBe('/change-password');
  });

  it('redirects to home when the user lacks the required permission', async () => {
    const router = setUp();
    const auth = TestBed.inject(Auth);
    auth.currentUser.set({
      id: 1,
      firstName: 'Jan',
      roles: ['Pracownik'],
      permissions: [],
      mustChangePassword: false,
    });

    await router.navigateByUrl('/roles');
    expect(router.url).toBe('/');

    auth.currentUser.set({
      id: 1,
      firstName: 'Jan',
      roles: ['Administrator'],
      permissions: ['ROLES_MANAGE'],
      mustChangePassword: false,
    });
    await router.navigateByUrl('/roles');
    expect(router.url).toBe('/roles');
  });
});
