import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { disabled, form, FormField, FormRoot, maxLength, required } from '@angular/forms/signals';
import { MatAnchor, MatButton } from '@angular/material/button';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Auth, Permission } from '../../../core/auth/auth';
import { PageHeader } from '../../../shared/page-header';
import { PermissionInfo, RoleDraft, toDraft } from '../role';
import { RoleApi } from '../role-api';

@Component({
  selector: 'app-role-form',
  imports: [
    FormRoot,
    FormField,
    RouterLink,
    MatFormField,
    MatLabel,
    MatError,
    MatInput,
    MatCheckbox,
    MatButton,
    MatAnchor,
    MatProgressBar,
    PageHeader,
  ],
  templateUrl: './role-form.html',
})
export default class RoleForm {
  readonly id = input<string>();

  private readonly api = inject(RoleApi);
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly role = this.api.get(this.id);
  protected readonly permissions = this.api.permissions();
  protected readonly isSystemAdmin = computed(() => this.role.value()?.systemAdmin ?? false);
  protected readonly title = computed(() => {
    if (!this.id()) return 'Nowa rola';
    return this.isSystemAdmin() ? 'Rola systemowa' : 'Edytuj rolę';
  });
  protected readonly permissionGroups = computed(() => {
    const groups = new Map<string, PermissionInfo[]>();
    for (const permission of this.permissions.value()) {
      const items = groups.get(permission.group) ?? [];
      items.push(permission);
      groups.set(permission.group, items);
    }
    return Array.from(groups, ([name, items]) => ({ name, items }));
  });

  private readonly draft = linkedSignal<RoleDraft>(() => toDraft(this.role.value()));
  protected readonly form = form(
    this.draft,
    (role) => {
      required(role.name, { message: 'Podaj nazwę roli' });
      maxLength(role.name, 100, { message: 'Nazwa roli może mieć maksymalnie 100 znaków' });
      maxLength(role.description, 500, { message: 'Opis może mieć maksymalnie 500 znaków' });
      disabled(role, { when: () => this.isSystemAdmin() });
    },
    {
      submission: {
        action: async (role) => {
          await firstValueFrom(this.api.save(role().value()));
          await this.auth.load();
          if (!this.auth.currentUser()) return;
          this.snackBar.open('Zapisano rolę');
          await this.router.navigate(['/roles']);
        },
      },
    },
  );

  protected hasPermission(code: Permission): boolean {
    return this.form.permissions().value().includes(code);
  }

  protected togglePermission(code: Permission, checked: boolean) {
    this.draft.update((current) => ({
      ...current,
      permissions: checked
        ? [...current.permissions.filter((item) => item !== code), code]
        : current.permissions.filter((item) => item !== code),
    }));
  }
}
