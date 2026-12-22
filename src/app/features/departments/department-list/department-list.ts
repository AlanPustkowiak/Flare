import { Component, computed, inject } from '@angular/core';
import { MatAnchor, MatIconButton } from '@angular/material/button';
import { MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardTitle } from '@angular/material/card';
import { MatIcon } from '@angular/material/icon';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Auth } from '../../../core/auth/auth';
import { injectConfirmDelete } from '../../../shared/confirm-delete';
import { PageHeader } from '../../../shared/page-header';
import { Department } from '../department';
import { DepartmentApi } from '../department-api';

@Component({
  selector: 'app-department-list',
  imports: [
    RouterLink,
    MatAnchor,
    MatIconButton,
    MatIcon,
    MatProgressBar,
    MatCard,
    MatCardHeader,
    MatCardTitle,
    MatCardContent,
    MatCardActions,
    PageHeader,
  ],
  templateUrl: './department-list.html',
})
export default class DepartmentList {
  private readonly api = inject(DepartmentApi);
  private readonly auth = inject(Auth);
  private readonly snackBar = inject(MatSnackBar);
  private readonly confirmDelete = injectConfirmDelete();

  protected readonly canWrite = computed(() => this.auth.hasPermission('DEPARTMENTS_WRITE'));
  protected readonly departments = this.api.list();

  protected async delete(department: Department) {
    if (!(await this.confirmDelete(`Usunąć departament ${department.name}?`))) return;
    await firstValueFrom(this.api.delete(department.id));
    this.snackBar.open('Usunięto departament');
    this.departments.reload();
  }
}
