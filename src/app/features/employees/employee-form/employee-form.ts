import { KeyValuePipe } from '@angular/common';
import { Component, inject, input, linkedSignal } from '@angular/core';
import { email, form, FormField, FormRoot, required, validate } from '@angular/forms/signals';
import { MatAnchor, MatButton } from '@angular/material/button';
import { MatOption } from '@angular/material/core';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSelect } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { formatIsoDate } from '../../../core/iso-date-adapter';
import { DateField } from '../../../shared/date-field';
import { PageHeader } from '../../../shared/page-header';
import { Department } from '../../departments/department';
import { DepartmentApi } from '../../departments/department-api';
import { EmployeeDraft, employeeStatusLabels, toDraft } from '../employee';
import { EmployeeApi } from '../employee-api';
import { EmployeePicker } from '../employee-picker/employee-picker';

const offsetIsoDate = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return formatIsoDate(date);
};

@Component({
  selector: 'app-employee-form',
  imports: [
    KeyValuePipe,
    FormRoot,
    FormField,
    RouterLink,
    MatFormField,
    MatLabel,
    MatError,
    MatInput,
    MatSelect,
    MatOption,
    MatButton,
    MatAnchor,
    MatProgressBar,
    PageHeader,
    DateField,
    EmployeePicker,
  ],
  templateUrl: './employee-form.html',
})
export default class EmployeeForm {
  readonly id = input<string>();

  private readonly api = inject(EmployeeApi);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly yesterday = offsetIsoDate(-1);
  protected readonly employee = this.api.get(this.id);
  protected readonly departments = inject(DepartmentApi).list();
  protected readonly statusLabels = employeeStatusLabels;
  protected readonly form = form(
    linkedSignal<EmployeeDraft>(() => toDraft(this.employee.value())),
    (employee) => {
      required(employee.firstName, { message: 'Podaj imię' });
      required(employee.lastName, { message: 'Podaj nazwisko' });
      required(employee.email, { message: 'Podaj email' });
      email(employee.email, { message: 'Niepoprawny email' });
      required(employee.jobTitle, { message: 'Podaj stanowisko' });
      required(employee.department, { message: 'Wybierz departament' });
      required(employee.hireDate, { message: 'Podaj datę zatrudnienia' });
      validate(employee.dateOfBirth, ({ value }) => {
        const birthDate = value();
        return birthDate && birthDate >= offsetIsoDate(0)
          ? { kind: 'past', message: 'Data urodzenia musi być w przeszłości' }
          : undefined;
      });
    },
    {
      submission: {
        action: async (employee) => {
          await firstValueFrom(this.api.save(employee().value()));
          this.snackBar.open('Zapisano pracownika');
          await this.router.navigate(['/employees']);
        },
      },
    },
  );

  protected readonly sameId = (a: Department | null, b: Department | null) => a?.id === b?.id;
}
