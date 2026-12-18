import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Page } from '../../core/page';
import { Employee, EmployeeDraft, EmployeeFilter } from './employee';

@Service()
export class EmployeeApi {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/employees';

  list(request: () => EmployeeFilter & { page: number; size: number; sort: string }) {
    return httpResource<Page<Employee>>(() => {
      const { status, departmentId, ...params } = request();
      return {
        url: this.url,
        params: { ...params, ...(status ? { status } : {}), ...(departmentId === null ? {} : { departmentId }) },
      };
    });
  }

  get(id: () => string | undefined) {
    return httpResource<Employee>(() => {
      const employeeId = id();
      return employeeId ? `${this.url}/${employeeId}` : undefined;
    });
  }

  save(employee: EmployeeDraft) {
    return employee.id
      ? this.http.put<Employee>(`${this.url}/${String(employee.id)}`, employee)
      : this.http.post<Employee>(this.url, employee);
  }

  delete(id: number) {
    return this.http.delete(`${this.url}/${String(id)}`);
  }
}
