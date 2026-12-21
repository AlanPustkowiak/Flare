# Angular 22 + TypeScript 6

## Components

- Standalone only, no NgModules. Don't write `standalone: true` (it's the default).
- **Don't set `changeDetection`.** OnPush is the default in v22 and the app is zoneless (no `zone.js`, no `NgZone`).
- State in signals: `signal`, `computed`, `linkedSignal`. Never a plain mutable field read by the template.
- `input()`, `output()`, `model()` instead of decorators. Route params come in as `input()` (`withComponentInputBinding`).
- DI through `inject()`, never through the constructor.
- Services: `@Service()` (v22, automatically provided singleton) instead of `@Injectable({ providedIn: 'root' })`.
- Routed (lazy) components: `export default class`, so `loadComponent: () => import('./x')` needs no `.then()`.
- Template members: `protected`; anything that shouldn't change: `readonly`.
- Template in a separate `.html` file. Inline only for a few-line template (e.g. `shared/`).
- No component `.css` files: styling via Material + Tailwind (see `ui.md`).
- `host: {}` instead of `@HostBinding` / `@HostListener`.
- Bindings `[class.x]`, `[style.x]` instead of `ngClass` / `ngStyle`.
- Control flow `@if`, `@for` (always with a meaningful `track`), `@switch`, `@let`. `@defer` for heavy parts of a view.

## Naming (style guide v20+)

- Files and classes without type suffixes: `employee-list.ts` → `class EmployeeList`, `employee-api.ts` → `class EmployeeApi`.
- Services named by their role (`EmployeeApi`, `AuthStore`), not `XService`.
- One concept per file. File names in kebab-case.

## Data and HTTP

- Reads: `httpResource()` (stable in v22) directly in the component that needs the data, or a method in `*-api.ts` that returns a resource. Use `value()`, `isLoading()`, `error()` and `reload()`. No manual `subscribe` for reads.
- Writes (POST/PUT/DELETE): methods in `*-api.ts` returning `Observable`. In the component, `await firstValueFrom(...)` inside the form's `submit()` action or an `async` method.
- HTTP errors are handled globally by the interceptor in `core/`. Components don't duplicate error snackbars.
- API URLs are relative: `/api/...`. In dev, `proxy.conf.json` forwards them to :8080. In production the frontend and API share a domain. No environment files with addresses.
- If `subscribe` is truly needed: `takeUntilDestroyed()`.

## Forms

- **Signal Forms** (`@angular/forms/signals`, stable in v22): `form(model, schema, { submission: { action } })`, `<form [formRoot]="form">` (handles submit and `novalidate`), `[formField]` on the controls, validators with a Polish `message` in the schema.
- The submit button is `type="submit"`, blocked while `form().submitting()`. Errors go in `<mat-error>{{ form.x().errors()[0]?.message }}</mat-error>`.
- The form model is separate from the API model when they differ (e.g. `null` from the backend → `''` in text fields): a `toDraft()` function next to the model type. Edit forms: `form(linkedSignal(() => toDraft(resource.value())))`.
- Dates as ISO strings `yyyy-MM-dd` (the same format as `LocalDate` in the backend), edited through `<app-date-field>` (`shared/date-field`, Material `MatDatepicker` with `IsoDateAdapter`). No `Date` objects in models, so no time zone shifts.
- Don't mix in `ngModel` or Reactive Forms.

## Routing

- Every area is lazy loaded: `loadChildren: () => import('./features/x/x.routes')` (default export), and views inside it are `loadComponent`.
- Paths are nouns in kebab-case: `/employees`, `/employees/new`, `/employees/:id`.
- Navigation via `routerLink` in templates. `Router.navigate` only after an action (e.g. after saving).

## TypeScript

- `strict` with no exceptions, never `any` (use `unknown` + narrowing when needed).
- Types inferred wherever obvious. Explicit types on public APIs (services, `input()` with a non-obvious type).
- Union literal types instead of `enum` (`type Status = 'ACTIVE' | 'ON_LEAVE'`).
- `interface` for API models. Optional fields only where the backend can actually leave them out.
- Modern syntax: `??`, `?.`, `satisfies`, destructuring, `const` by default.

## Tests (Vitest)

- `*.spec.ts` next to the file. `describe`, `it`, `expect`, `vi` imported explicitly from `vitest` (no globals). `TestBed` with `provideHttpClient()`, `provideHttpClientTesting()`, `provideRouter([])`.
- HTTP mocked through `HttpTestingController`. Assertions on rendered DOM and behavior.
- A test that only checks `toBeTruthy()` on a component makes sense only as a smoke test of new views.
