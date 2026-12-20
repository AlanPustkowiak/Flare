import { booleanAttribute, Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  template: `
    <header
      class="mb-6 flex flex-wrap items-center gap-4"
      [class.justify-between]="!centered()"
      [class.justify-center]="centered()"
    >
      <h1 class="m-0 text-2xl font-medium">{{ title() }}</h1>
      <div class="flex items-center gap-2 empty:hidden"><ng-content /></div>
    </header>
  `,
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly centered = input(false, { transform: booleanAttribute });
}
