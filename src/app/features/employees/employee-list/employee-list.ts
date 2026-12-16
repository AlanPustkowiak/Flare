import { Component, inject, signal } from '@angular/core';
import { debounce, form, FormField } from '@angular/forms/signals';
import { MatAnchor, MatIconButton } from '@angular/material/button';
import { MatFormField, MatLabel, MatPrefix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { injectConfirmDelete } from '../../../shared/confirm-delete';
import { PageHeader } from '../../../shared/page-header';
import { Employee, EmployeeStatus, employeeStatusLabels } from '../employee';
import { EmployeeApi } from '../employee-api';

@Component({
  selector: 'app-employee-list',
  imports: [
    FormField,
    RouterLink,
    MatAnchor,
    MatIconButton,
    MatIcon,
    MatFormField,
    MatLabel,
    MatPrefix,
    MatInput,
    MatProgressBar,
    MatTableModule,
    PageHeader,
  ],
  templateUrl: './employee-list.html',
})
export default class EmployeeList {
  private readonly api = inject(EmployeeApi);
  private readonly snackBar = inject(MatSnackBar);
  private readonly confirmDelete = injectConfirmDelete();

  protected readonly search = form(signal({ query: '' }), (search) => {
    debounce(search.query, 300);
  });
  protected readonly employees = this.api.search(() => this.search.query().value());
  protected readonly columns = [
    'name',
    'email',
    'jobTitle',
    'phone',
    'department',
    'workLocation',
    'status',
    'actions',
  ];

  protected statusLabel(status: EmployeeStatus) {
    return employeeStatusLabels[status];
  }

  protected async delete(employee: Employee) {
    if (!(await this.confirmDelete(`Usunąć pracownika ${employee.name}?`))) return;
    await firstValueFrom(this.api.delete(employee.id));
    this.snackBar.open('Usunięto pracownika');
    this.employees.reload();
  }
}
