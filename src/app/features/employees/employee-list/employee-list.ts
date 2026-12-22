import { KeyValuePipe } from '@angular/common';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { debounce, form, FormField } from '@angular/forms/signals';
import { MatAnchor, MatIconButton } from '@angular/material/button';
import { MatOption } from '@angular/material/core';
import { MatFormField, MatLabel, MatPrefix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSelect } from '@angular/material/select';
import { MatSort, MatSortHeader, Sort } from '@angular/material/sort';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Auth } from '../../../core/auth/auth';
import { injectConfirmDelete } from '../../../shared/confirm-delete';
import { PageHeader } from '../../../shared/page-header';
import { DepartmentApi } from '../../departments/department-api';
import { Employee, EmployeeFilter, EmployeeStatus, employeeStatusLabels } from '../employee';
import { EmployeeApi } from '../employee-api';

@Component({
  selector: 'app-employee-list',
  imports: [
    KeyValuePipe,
    FormField,
    RouterLink,
    MatAnchor,
    MatIconButton,
    MatIcon,
    MatFormField,
    MatLabel,
    MatPrefix,
    MatInput,
    MatSelect,
    MatOption,
    MatPaginator,
    MatProgressBar,
    MatTableModule,
    MatSort,
    MatSortHeader,
    PageHeader,
  ],
  templateUrl: './employee-list.html',
})
export default class EmployeeList {
  private readonly api = inject(EmployeeApi);
  private readonly auth = inject(Auth);
  private readonly snackBar = inject(MatSnackBar);
  private readonly confirmDelete = injectConfirmDelete();

  protected readonly canWrite = computed(() => this.auth.hasPermission('EMPLOYEES_WRITE'));
  protected readonly departments = inject(DepartmentApi).list();
  protected readonly statusLabels = employeeStatusLabels;
  protected readonly filter = form(
    signal<EmployeeFilter>({ query: '', status: null, departmentId: null }),
    (filter) => {
      debounce(filter.query, 300);
    },
  );
  protected readonly sort = signal<Sort>({ active: 'lastName', direction: 'asc' });
  protected readonly pageSize = signal(20);
  protected readonly pageIndex = linkedSignal({
    source: () => [this.filter().value(), this.sort()],
    computation: () => 0,
  });
  protected readonly employees = this.api.list(() => ({
    ...this.filter().value(),
    page: this.pageIndex(),
    size: this.pageSize(),
    sort: `${this.sort().active},${this.sort().direction}`,
  }));
  protected readonly columns = computed(() => {
    const base = ['lastName', 'firstName', 'email', 'jobTitle', 'phone', 'department', 'workLocation', 'status'];
    return this.canWrite() ? [...base, 'actions'] : base;
  });

  protected statusLabel(status: EmployeeStatus) {
    return employeeStatusLabels[status];
  }

  protected changePage({ pageIndex, pageSize }: PageEvent) {
    this.pageIndex.set(pageIndex);
    this.pageSize.set(pageSize);
  }

  protected async delete(employee: Employee) {
    if (!(await this.confirmDelete(`Usunąć pracownika ${employee.firstName} ${employee.lastName}?`))) return;
    await firstValueFrom(this.api.delete(employee.id));
    this.snackBar.open('Usunięto pracownika');
    const lastOnPage = this.employees.value()?.content.length === 1;
    if (lastOnPage && this.pageIndex() > 0) this.pageIndex.update((index) => index - 1);
    else this.employees.reload();
  }
}
