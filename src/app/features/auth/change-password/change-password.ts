import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, minLength, required, validate } from '@angular/forms/signals';
import { MatAnchor, MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../core/auth/auth';
import { PageHeader } from '../../../shared/page-header';

@Component({
  selector: 'app-change-password',
  imports: [
    FormRoot,
    FormField,
    RouterLink,
    MatFormField,
    MatLabel,
    MatHint,
    MatError,
    MatInput,
    MatButton,
    MatAnchor,
    PageHeader,
  ],
  templateUrl: './change-password.html',
})
export default class ChangePassword {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly forced = computed(() => this.auth.currentUser()?.mustChangePassword ?? false);
  protected readonly form = form(
    signal({ currentPassword: '', newPassword: '', repeatedPassword: '' }),
    (password) => {
      required(password.currentPassword, { message: 'Podaj obecne hasło', when: () => !this.forced() });
      required(password.newPassword, { message: 'Podaj nowe hasło' });
      minLength(password.newPassword, 12, { message: 'Nowe hasło musi mieć co najmniej 12 znaków' });
      validate(password.newPassword, ({ value, valueOf }) =>
        !this.forced() && value() === valueOf(password.currentPassword)
          ? { kind: 'unchanged', message: 'Nowe hasło musi się różnić od obecnego' }
          : undefined,
      );
      required(password.repeatedPassword, { message: 'Powtórz nowe hasło' });
      validate(password.repeatedPassword, ({ value, valueOf }) =>
        value() === valueOf(password.newPassword)
          ? undefined
          : { kind: 'mismatch', message: 'Hasła nie są takie same' },
      );
    },
    {
      submission: {
        action: async (password) => {
          const { currentPassword, newPassword } = password().value();
          await this.auth.changePassword(this.forced() ? null : currentPassword, newPassword);
          this.snackBar.open('Zmieniono hasło');
          await this.router.navigate(['/']);
        },
      },
    },
  );
}
