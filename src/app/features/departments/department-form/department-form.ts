import { Component, inject, input, linkedSignal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { MatAnchor, MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { PageHeader } from '../../../shared/page-header';
import { EmployeePicker } from '../../employees/employee-picker/employee-picker';
import { DepartmentDraft, toDraft } from '../department';
import { DepartmentApi } from '../department-api';

@Component({
  selector: 'app-department-form',
  imports: [
    FormRoot,
    FormField,
    RouterLink,
    MatFormField,
    MatLabel,
    MatError,
    MatInput,
    MatButton,
    MatAnchor,
    MatProgressBar,
    PageHeader,
    EmployeePicker,
  ],
  templateUrl: './department-form.html',
})
export default class DepartmentForm {
  readonly id = input<string>();

  private readonly api = inject(DepartmentApi);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly department = this.api.get(this.id);
  protected readonly form = form(
    linkedSignal<DepartmentDraft>(() => toDraft(this.department.value())),
    (department) => {
      required(department.name, { message: 'Podaj nazwę departamentu' });
    },
    {
      submission: {
        action: async (department) => {
          await firstValueFrom(this.api.save(department().value()));
          this.snackBar.open('Zapisano departament');
          await this.router.navigate(['/departments']);
        },
      },
    },
  );
}
