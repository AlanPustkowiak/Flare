import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { PermissionInfo, Role, RoleDraft } from './role';

@Service()
export class RoleApi {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/roles';

  list() {
    return httpResource<Role[]>(() => this.url, { defaultValue: [] });
  }

  get(id: () => string | undefined) {
    return httpResource<Role>(() => {
      const roleId = id();
      return roleId ? `${this.url}/${roleId}` : undefined;
    });
  }

  permissions() {
    return httpResource<PermissionInfo[]>(() => '/api/permissions', { defaultValue: [] });
  }

  save(role: RoleDraft) {
    return role.id ? this.http.put<Role>(`${this.url}/${String(role.id)}`, role) : this.http.post<Role>(this.url, role);
  }

  delete(id: number) {
    return this.http.delete(`${this.url}/${String(id)}`);
  }
}
