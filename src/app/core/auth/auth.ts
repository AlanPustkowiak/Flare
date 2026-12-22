import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export type Permission =
  | 'EMPLOYEES_READ_ALL'
  | 'EMPLOYEES_WRITE'
  | 'DEPARTMENTS_WRITE'
  | 'ACCOUNTS_MANAGE'
  | 'PASSWORDS_RESET'
  | 'ROLES_MANAGE';

export interface CurrentUser {
  id: number;
  firstName: string;
  roles: string[];
  permissions: Permission[];
  mustChangePassword: boolean;
}

@Service()
export class Auth {
  private readonly http = inject(HttpClient);

  readonly currentUser = signal<CurrentUser | null>(null);

  hasPermission(permission: Permission): boolean {
    return this.currentUser()?.permissions.includes(permission) ?? false;
  }

  hasAnyPermission(...permissions: Permission[]): boolean {
    return permissions.some((permission) => this.hasPermission(permission));
  }

  async load() {
    try {
      this.currentUser.set(await firstValueFrom(this.http.get<CurrentUser>('/api/auth/me')));
    } catch {
      // 401 just means "not logged in"; other errors already got a snackbar from the interceptor.
      this.currentUser.set(null);
    }
  }

  async login(email: string, password: string) {
    await firstValueFrom(this.http.post('/api/auth/login', new HttpParams({ fromObject: { email, password } })));
    await this.load();
  }

  async changePassword(currentPassword: string | null, newPassword: string) {
    await firstValueFrom(this.http.put('/api/auth/password', { currentPassword, newPassword }));
    await this.load();
  }

  async logout() {
    await firstValueFrom(this.http.post('/api/auth/logout', null));
    this.currentUser.set(null);
  }
}
