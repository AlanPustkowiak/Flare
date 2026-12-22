import { Component, computed, inject } from '@angular/core';
import { MatAnchor, MatIconButton } from '@angular/material/button';
import {
  MatCard,
  MatCardActions,
  MatCardContent,
  MatCardHeader,
  MatCardSubtitle,
  MatCardTitle,
} from '@angular/material/card';
import { MatChip, MatChipSet } from '@angular/material/chips';
import { MatIcon } from '@angular/material/icon';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTooltip } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Permission } from '../../../core/auth/auth';
import { injectConfirmDelete } from '../../../shared/confirm-delete';
import { PageHeader } from '../../../shared/page-header';
import { Role } from '../role';
import { RoleApi } from '../role-api';

@Component({
  selector: 'app-role-list',
  imports: [
    RouterLink,
    MatAnchor,
    MatIconButton,
    MatIcon,
    MatProgressBar,
    MatCard,
    MatCardHeader,
    MatCardTitle,
    MatCardSubtitle,
    MatCardContent,
    MatCardActions,
    MatChipSet,
    MatChip,
    MatTooltip,
    PageHeader,
  ],
  templateUrl: './role-list.html',
})
export default class RoleList {
  private readonly api = inject(RoleApi);
  private readonly snackBar = inject(MatSnackBar);
  private readonly confirmDelete = injectConfirmDelete();

  protected readonly roles = this.api.list();
  protected readonly permissions = this.api.permissions();
  protected readonly permissionLabels = computed(
    () => new Map(this.permissions.value().map((permission) => [permission.code, permission.label])),
  );

  protected permissionLabel(code: Permission): string {
    return this.permissionLabels().get(code) ?? code;
  }

  protected async delete(role: Role) {
    if (!(await this.confirmDelete(`Usunąć rolę ${role.name}?`))) return;
    await firstValueFrom(this.api.delete(role.id));
    this.snackBar.open('Usunięto rolę');
    this.roles.reload();
  }
}
