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

  create(department: DepartmentDraft) {
    return this.http.post<Department>(this.url, department);
  }
}
