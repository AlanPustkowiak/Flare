import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialog,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
} from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-confirm-delete',
  imports: [MatDialogContent, MatDialogActions, MatDialogClose, MatButton],
  template: `
    <mat-dialog-content>{{ message }}</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" mat-dialog-close>Anuluj</button>
      <button mat-flat-button type="button" [mat-dialog-close]="true">Usuń</button>
    </mat-dialog-actions>
  `,
})
class ConfirmDelete {
  protected readonly message = inject<string>(MAT_DIALOG_DATA);
}

export function injectConfirmDelete() {
  const dialog = inject(MatDialog);
  return async (message: string) =>
    (await firstValueFrom(
      dialog.open<ConfirmDelete, string, boolean>(ConfirmDelete, { data: message }).afterClosed(),
    )) === true;
}
