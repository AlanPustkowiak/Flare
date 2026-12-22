import { describe, expect, it } from 'vitest';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatMenuHarness } from '@angular/material/menu/testing';
import { MatTabLinkHarness } from '@angular/material/tabs/testing';
import { provideRouter, Router } from '@angular/router';
import { Auth } from '../auth/auth';
import Shell from './shell';

@Component({ template: '' })
class DummyPage {}

describe('Shell', () => {
  it('groups Pracownicy and Departamenty under an HR dropdown and marks HR active on child routes', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          { path: '', component: DummyPage },
          { path: 'employees', component: DummyPage },
          { path: 'departments', component: DummyPage },
          { path: 'roles', component: DummyPage },
        ]),
      ],
    });
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(Shell);
    fixture.detectChanges();

    const loader = TestbedHarnessEnvironment.loader(fixture);
    const hrTab = await loader.getHarness(MatTabLinkHarness.with({ label: /HR/ }));
    expect(await hrTab.isActive()).toBe(false);
    expect(await loader.getAllHarnesses(MatTabLinkHarness.with({ label: /Administracja/ }))).toHaveLength(0);

    const hrMenu = await loader.getHarness(MatMenuHarness.with({ triggerText: /HR/ }));
    await hrMenu.open();
    const items = await hrMenu.getItems();
    expect(await Promise.all(items.map((item) => item.getText()))).toEqual([
      'groups Pracownicy',
      'corporate_fare Departamenty',
    ]);
    await hrMenu.close();

    await router.navigateByUrl('/employees');
    await fixture.whenStable();
    expect(await hrTab.isActive()).toBe(true);

    await router.navigateByUrl('/departments');
    await fixture.whenStable();
    expect(await hrTab.isActive()).toBe(true);
  });

  it('shows the Administracja menu only for users with ROLES_MANAGE permission', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          { path: '', component: DummyPage },
          { path: 'roles', component: DummyPage },
        ]),
      ],
    });
    TestBed.inject(Auth).currentUser.set({
      id: 1,
      firstName: 'Administrator',
      roles: ['Administrator'],
      permissions: ['ROLES_MANAGE'],
      mustChangePassword: false,
    });
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(Shell);
    fixture.detectChanges();

    const loader = TestbedHarnessEnvironment.loader(fixture);
    const adminTab = await loader.getHarness(MatTabLinkHarness.with({ label: /Administracja/ }));
    const adminMenu = await loader.getHarness(MatMenuHarness.with({ triggerText: /Administracja/ }));
    await adminMenu.open();
    const items = await adminMenu.getItems();
    expect(await Promise.all(items.map((item) => item.getText()))).toEqual(['admin_panel_settings Role']);
    await adminMenu.close();

    await router.navigateByUrl('/roles');
    await fixture.whenStable();
    expect(await adminTab.isActive()).toBe(true);
  });
});
