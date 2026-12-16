import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { MatAnchor, MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { PageHeader } from '../../../shared/page-header';
import { DepartmentDraft } from '../department';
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
    PageHeader,
  ],
  templateUrl: './department-form.html',
})
export default class DepartmentForm {
  private readonly api = inject(DepartmentApi);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly form = form(
    signal<DepartmentDraft>({ name: '', description: '' }),
    (department) => {
      required(department.name, { message: 'Podaj nazwę departamentu' });
    },
    {
      submission: {
        action: async (department) => {
          await firstValueFrom(this.api.create(department().value()));
          this.snackBar.open('Dodano departament');
          await this.router.navigate(['/departments']);
        },
      },
    },
  );
}
