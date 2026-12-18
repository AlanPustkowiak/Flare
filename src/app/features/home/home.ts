import { Component, inject } from '@angular/core';
import { Auth } from '../../core/auth/auth';

@Component({
  selector: 'app-home',
  template: `<h1 class="m-0 mb-6 text-center text-2xl font-medium">Witaj, {{ auth.currentUser()?.firstName }}</h1>`,
})
export default class Home {
  protected readonly auth = inject(Auth);
}
