import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Employee, EmployeeDraft } from './employee';

@Service()
export class EmployeeApi {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/employees';

  search(query: () => string) {
    return httpResource<Employee[]>(() => ({ url: `${this.url}/search`, params: { query: query() } }), {
      defaultValue: [],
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
