import { DatePipe } from '@angular/common';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { debounce, form, FormField } from '@angular/forms/signals';
import { MatAnchor, MatIconButton } from '@angular/material/button';
import { MatOption } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { MatFormField, MatLabel, MatPrefix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSelect } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTooltip } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Auth } from '../../../core/auth/auth';
import { PageHeader } from '../../../shared/page-header';
import { RoleApi } from '../../roles/role-api';
import { Account, accountDisplayName, AccountFilter } from '../account';
import { AccountApi } from '../account-api';
import { ResetPasswordDialog } from '../reset-password-dialog/reset-password-dialog';

@Component({
  selector: 'app-account-list',
  imports: [
    DatePipe,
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
    MatTooltip,
    PageHeader,
  ],
  templateUrl: './account-list.html',
})
export default class AccountList {
  private readonly api = inject(AccountApi);
  private readonly auth = inject(Auth);
  private readonly dialog = inject(MatDialog);

  protected readonly canManage = computed(() => this.auth.hasPermission('ACCOUNTS_MANAGE'));
  protected readonly canResetPassword = computed(() => this.auth.hasPermission('PASSWORDS_RESET'));
  protected readonly currentUserId = computed(() => this.auth.currentUser()?.id ?? null);
  protected readonly roles = inject(RoleApi).list();
  protected readonly filter = form(signal<AccountFilter>({ query: '', enabled: null, roleId: null }), (filter) => {
    debounce(filter.query, 300);
  });
  protected readonly pageSize = signal(20);
  protected readonly pageIndex = linkedSignal({
    source: () => this.filter().value(),
    computation: () => 0,
  });
  protected readonly accounts = this.api.list(() => ({
    ...this.filter().value(),
    page: this.pageIndex(),
    size: this.pageSize(),
  }));
  protected readonly columns = computed(() => {
    const base = ['user', 'email', 'roles', 'status', 'lastLoginAt'];
    return this.canResetPassword() ? [...base, 'actions'] : base;
  });

  protected displayName(account: Account): string {
    return accountDisplayName(account);
  }

  protected roleNames(account: Account): string {
    return account.roles.map((role) => role.name).join(', ');
  }

  protected changePage({ pageIndex, pageSize }: PageEvent) {
    this.pageIndex.set(pageIndex);
    this.pageSize.set(pageSize);
  }

  protected async resetPassword(account: Account) {
    const changed = await firstValueFrom(
      this.dialog
        .open<ResetPasswordDialog, Account, boolean>(ResetPasswordDialog, { data: account, width: '480px' })
        .afterClosed(),
    );
    if (changed) this.accounts.reload();
  }
}
