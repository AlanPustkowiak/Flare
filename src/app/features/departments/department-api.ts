import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Department, DepartmentDraft } from './department';

@Service()
export class DepartmentApi {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/departments';

  list() {
    return httpResource<Department[]>(() => this.url, { defaultValue: [] });
  }

  get(id: () => string | undefined) {
    return httpResource<Department>(() => {
      const departmentId = id();
      return departmentId ? `${this.url}/${departmentId}` : undefined;
    });
  }

  save(department: DepartmentDraft) {
    return department.id
      ? this.http.put<Department>(`${this.url}/${String(department.id)}`, department)
      : this.http.post<Department>(this.url, department);
  }

  delete(id: number) {
    return this.http.delete(`${this.url}/${String(id)}`);
  }
}
