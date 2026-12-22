import { NgOptimizedImage } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { MatTabLink, MatTabNav, MatTabNavPanel } from '@angular/material/tabs';
import { MatToolbar } from '@angular/material/toolbar';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { Auth, Permission } from '../auth/auth';

interface NavItem {
  path: string;
  label: string;
  icon: string;
  permission?: Permission;
}

interface NavSection {
  label: string;
  items: NavItem[];
}

@Component({
  selector: 'app-shell',
  imports: [
    NgOptimizedImage,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    MatToolbar,
    MatTabNav,
    MatTabLink,
    MatTabNavPanel,
    MatButton,
    MatIcon,
    MatMenu,
    MatMenuItem,
    MatMenuTrigger,
  ],
  templateUrl: './shell.html',
})
export default class Shell {
  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );
  private readonly allSections: NavSection[] = [
    {
      label: 'HR',
      items: [
        { path: '/employees', label: 'Pracownicy', icon: 'groups' },
        { path: '/departments', label: 'Departamenty', icon: 'corporate_fare' },
      ],
    },
    {
      label: 'Administracja',
      items: [{ path: '/roles', label: 'Role', icon: 'admin_panel_settings', permission: 'ROLES_MANAGE' }],
    },
  ];

  protected readonly auth = inject(Auth);
  protected readonly sections = computed(() =>
    this.allSections
      .map((section) => ({
        ...section,
        items: section.items.filter((item) => !item.permission || this.auth.hasPermission(item.permission)),
      }))
      .filter((section) => section.items.length > 0),
  );

  protected isSectionActive(section: NavSection): boolean {
    const path = this.url().split('?')[0] ?? '';
    return section.items.some((item) => path === item.path || path.startsWith(`${item.path}/`));
  }

  protected async logout() {
    await this.auth.logout();
    await this.router.navigate(['/login']);
  }
}
