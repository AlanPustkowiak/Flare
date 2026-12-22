import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { form, FormRoot, validate } from '@angular/forms/signals';
import { MatAnchor, MatButton } from '@angular/material/button';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Auth } from '../../../core/auth/auth';
import { PageHeader } from '../../../shared/page-header';
import { RoleApi } from '../../roles/role-api';
import { accountDisplayName, UpdateAccountPayload } from '../account';
import { AccountApi } from '../account-api';

@Component({
  selector: 'app-account-edit',
  imports: [
    DatePipe,
    FormRoot,
    RouterLink,
    MatCheckbox,
    MatSlideToggle,
    MatButton,
    MatAnchor,
    MatProgressBar,
    PageHeader,
  ],
  templateUrl: './account-edit.html',
})
export default class AccountEdit {
  readonly id = input.required<string>();

  private readonly api = inject(AccountApi);
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly account = this.api.get(this.id);
  protected readonly roles = inject(RoleApi).list();
  protected readonly displayName = computed(() => {
    const value = this.account.value();
    return value ? accountDisplayName(value) : '';
  });
  protected readonly isSelf = computed(() => this.account.value()?.id === this.auth.currentUser()?.id);

  private readonly draft = linkedSignal<UpdateAccountPayload>(() => {
    const value = this.account.value();
    return value
      ? { roleIds: value.roles.map((role) => role.id), enabled: value.enabled }
      : { roleIds: [], enabled: true };
  });
  protected readonly form = form(
    this.draft,
    (account) => {
      validate(account.roleIds, ({ value }) =>
        value().length === 0 ? { kind: 'required', message: 'Wybierz co najmniej jedną rolę' } : undefined,
      );
    },
    {
      submission: {
        action: async (account) => {
          const current = this.account.value();
          if (!current) return;
          await firstValueFrom(this.api.update(current.id, account().value()));
          if (this.isSelf()) {
            await this.auth.load();
            if (!this.auth.currentUser()) return;
          }
          this.snackBar.open('Zapisano konto');
          await this.router.navigate(['/accounts']);
        },
      },
    },
  );

  protected setEnabled(enabled: boolean) {
    this.draft.update((current) => ({ ...current, enabled }));
  }

  protected hasRole(roleId: number): boolean {
    return this.form.roleIds().value().includes(roleId);
  }

  protected toggleRole(roleId: number, checked: boolean) {
    this.form.roleIds().markAsTouched();
    this.draft.update((current) => ({
      ...current,
      roleIds: checked
        ? [...current.roleIds.filter((id) => id !== roleId), roleId]
        : current.roleIds.filter((id) => id !== roleId),
    }));
  }
}
