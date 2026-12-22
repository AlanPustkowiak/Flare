import { Component, effect, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, minLength, required, validate } from '@angular/forms/signals';
import { MatAutocomplete, MatAutocompleteSelectedEvent, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { MatAnchor, MatButton, MatIconButton } from '@angular/material/button';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatOption } from '@angular/material/core';
import { MatError, MatFormField, MatHint, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatProgressBar } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { PageHeader } from '../../../shared/page-header';
import { RoleApi } from '../../roles/role-api';
import { AvailableEmployee } from '../account';
import { AccountApi } from '../account-api';

interface CreateAccountDraft {
  employee: AvailableEmployee | null;
  roleIds: number[];
  temporaryPassword: string;
}

const formatEmployee = (employee: AvailableEmployee | null): string =>
  employee ? `${employee.firstName} ${employee.lastName} (${employee.email})` : '';

@Component({
  selector: 'app-account-create',
  imports: [
    FormRoot,
    FormField,
    RouterLink,
    MatFormField,
    MatLabel,
    MatHint,
    MatError,
    MatInput,
    MatSuffix,
    MatAutocomplete,
    MatAutocompleteTrigger,
    MatOption,
    MatCheckbox,
    MatButton,
    MatAnchor,
    MatIconButton,
    MatIcon,
    MatProgressBar,
    PageHeader,
  ],
  templateUrl: './account-create.html',
})
export default class AccountCreate {
  private readonly api = inject(AccountApi);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  private readonly opened = signal(false);
  private readonly typedQuery = signal('');
  private readonly debouncedQuery = signal('');

  protected readonly roles = inject(RoleApi).list();
  protected readonly availableEmployees = this.api.availableEmployees(() =>
    this.opened() ? this.debouncedQuery() : undefined,
  );
  protected readonly employeeText = signal('');
  protected readonly showPassword = signal(false);
  protected readonly displayEmployee = (value: AvailableEmployee | string | null) =>
    typeof value === 'string' ? value : formatEmployee(value);

  private readonly draft = signal<CreateAccountDraft>({
    employee: null,
    roleIds: [],
    temporaryPassword: '',
  });
  protected readonly form = form(
    this.draft,
    (account) => {
      required(account.employee, { message: 'Wybierz pracownika' });
      validate(account.roleIds, ({ value }) =>
        value().length === 0 ? { kind: 'required', message: 'Wybierz co najmniej jedną rolę' } : undefined,
      );
      required(account.temporaryPassword, { message: 'Podaj hasło tymczasowe' });
      minLength(account.temporaryPassword, 12, { message: 'Hasło tymczasowe musi mieć co najmniej 12 znaków' });
    },
    {
      submission: {
        action: async (account) => {
          const { employee, roleIds, temporaryPassword } = account().value();
          if (!employee) return;
          await firstValueFrom(this.api.create({ employeeId: employee.id, roleIds, temporaryPassword }));
          this.snackBar.open('Utworzono konto');
          await this.router.navigate(['/accounts']);
        },
      },
    },
  );

  constructor() {
    effect((onCleanup) => {
      const term = this.typedQuery();
      if (!term) {
        this.debouncedQuery.set('');
        return;
      }
      const timer = setTimeout(() => {
        this.debouncedQuery.set(term);
        this.opened.set(true);
      }, 250);
      onCleanup(() => {
        clearTimeout(timer);
      });
    });
  }

  protected openEmployees() {
    this.opened.set(true);
  }

  protected onEmployeeInput(event: Event) {
    const text = (event.target as HTMLInputElement).value;
    this.employeeText.set(text);
    this.typedQuery.set(text.trim());
    if (!text.trim()) {
      this.draft.update((current) => ({ ...current, employee: null }));
    }
  }

  protected selectEmployee(event: MatAutocompleteSelectedEvent) {
    const selected: unknown = event.option.value;
    if (!isAvailableEmployee(selected)) return;
    this.opened.set(false);
    this.draft.update((current) => ({ ...current, employee: selected }));
    this.employeeText.set(formatEmployee(selected));
    this.typedQuery.set('');
  }

  protected clearEmployee(event: Event) {
    event.stopPropagation();
    this.opened.set(false);
    this.draft.update((current) => ({ ...current, employee: null }));
    this.employeeText.set('');
    this.typedQuery.set('');
  }

  protected syncEmployeeText(panelOpen: boolean) {
    this.form.employee().markAsTouched();
    if (!panelOpen) {
      this.employeeText.set(formatEmployee(this.draft().employee));
      this.typedQuery.set('');
    }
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

function isAvailableEmployee(value: unknown): value is AvailableEmployee {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'number' &&
    'email' in value &&
    typeof value.email === 'string'
  );
}
