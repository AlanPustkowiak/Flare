import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, minLength, required } from '@angular/forms/signals';
import { MatButton, MatIconButton } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatError, MatFormField, MatHint, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { firstValueFrom } from 'rxjs';
import { Account, accountDisplayName } from '../account';
import { AccountApi } from '../account-api';

@Component({
  selector: 'app-reset-password-dialog',
  imports: [
    FormRoot,
    FormField,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose,
    MatFormField,
    MatLabel,
    MatHint,
    MatError,
    MatInput,
    MatSuffix,
    MatButton,
    MatIconButton,
    MatIcon,
  ],
  templateUrl: './reset-password-dialog.html',
})
export class ResetPasswordDialog {
  private readonly api = inject(AccountApi);
  private readonly dialogRef = inject(MatDialogRef<ResetPasswordDialog, boolean>);
  private readonly snackBar = inject(MatSnackBar);

  protected readonly account = inject<Account>(MAT_DIALOG_DATA);
  protected readonly displayName = accountDisplayName(this.account);
  protected readonly showPassword = signal(false);
  protected readonly form = form(
    signal({ temporaryPassword: '' }),
    (fields) => {
      required(fields.temporaryPassword, { message: 'Podaj hasło tymczasowe' });
      minLength(fields.temporaryPassword, 12, { message: 'Hasło tymczasowe musi mieć co najmniej 12 znaków' });
    },
    {
      submission: {
        action: async (fields) => {
          await firstValueFrom(this.api.resetPassword(this.account.id, fields().value().temporaryPassword));
          this.snackBar.open('Ustawiono hasło tymczasowe');
          this.dialogRef.close(true);
        },
      },
    },
  );
}
