import { NgOptimizedImage } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { Router } from '@angular/router';
import { Auth } from '../../../core/auth/auth';
import { isProblemDetail } from '../../../core/http-errors';

@Component({
  selector: 'app-login',
  imports: [
    NgOptimizedImage,
    FormRoot,
    FormField,
    MatCard,
    MatCardContent,
    MatFormField,
    MatLabel,
    MatError,
    MatInput,
    MatButton,
  ],
  templateUrl: './login.html',
})
export default class Login {
  readonly returnUrl = input<string>();

  private readonly auth = inject(Auth);
  private readonly router = inject(Router);

  protected readonly form = form(
    signal({ email: '', password: '' }),
    (credentials) => {
      required(credentials.email, { message: 'Podaj email' });
      email(credentials.email, { message: 'Niepoprawny email' });
      required(credentials.password, { message: 'Podaj hasło' });
    },
    {
      submission: {
        action: async (credentials) => {
          const { email, password } = credentials().value();
          try {
            await this.auth.login(email, password);
          } catch (error) {
            if (!(error instanceof HttpErrorResponse) || error.status !== 401) throw error;
            const message = isProblemDetail(error.error) ? error.error.detail : 'Nieprawidłowy email lub hasło';
            return { kind: 'credentials', message, fieldTree: credentials.password };
          }
          await this.router.navigateByUrl(this.safeReturnUrl());
          return undefined;
        },
      },
    },
  );

  /** Only paths inside the app, so a crafted link can't send the user to another site after login. */
  private safeReturnUrl() {
    const url = this.returnUrl();
    return url?.startsWith('/') && !url.startsWith('//') ? url : '/';
  }
}
