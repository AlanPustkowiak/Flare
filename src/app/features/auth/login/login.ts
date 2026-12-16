import { NgOptimizedImage } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MatCard, MatCardContent } from '@angular/material/card';
import { MatError, MatFormField, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { Router } from '@angular/router';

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
  private readonly router = inject(Router);

  protected readonly form = form(
    signal({ login: '', password: '' }),
    (credentials) => {
      required(credentials.login, { message: 'Podaj login' });
      required(credentials.password, { message: 'Podaj hasło' });
    },
    {
      submission: {
        action: async (credentials) => {
          const { login, password } = credentials().value();
          if (login !== 'admin' || password !== 'admin') {
            return { kind: 'credentials', message: 'Nieprawidłowy login lub hasło', fieldTree: credentials.password };
          }
          await this.router.navigate(['/employees']);
          return undefined;
        },
      },
    },
  );
}
