# UI design system

Goal: every screen looks like part of one product. Same colors, spacing, components and behavior.

## Foundation

- **Angular Material 3** is the only source of components and colors. The theme lives in `src/theme.scss` (primary: orange, the brand color from the logo). The second brand color is the logo's graphite (`$logo-graphite`), used for the top app bar. The overrides of components on graphite (toolbar, tabs, icon buttons) live in `theme.scss` under `.mat-toolbar`, using the `inverse-*` tokens.
- **Tailwind** only for layout: flex/grid, spacing, widths, responsiveness. Colors in Tailwind only through the tokens mapped in `src/styles.css` (`bg-surface`, `text-primary`, `text-on-surface-variant`, `border-outline-variant`, `text-error`…), which point to `--mat-sys-*`.
- Banned: hardcoded colors (`#hex`, `rgb()`, `orange-400`, `gray-200`), `::ng-deep`, `!important`, overriding the internal `.mat-mdc-*` classes, component `.css` files.
- Tailwind utilities live in a CSS layer, so they **never override** Material component styles (colors, fonts of buttons and fields). Material also sets `display` on its own elements (`mat-card-content`, `mat-form-field`…), so `flex` / `grid` go on your **own wrapper** (`<div class="flex …">`). On Material tags, use only sizing and placement in the parent (`w-full`, `max-w-sm`, `flex-1`, `self-end`).
- If a Material component doesn't look right, change the theme (tokens / `mat.*-overrides` in `theme.scss`) globally, never in one place.

## Components

- Always use a Material component when one exists: `mat-button` / `mat-flat-button` / `mat-icon-button`, `mat-form-field` + `matInput`, `mat-select`, `mat-table`, `mat-tab-nav-bar`, `mat-card`, `mat-dialog`, `mat-snack-bar`, `mat-progress-bar`, `mat-toolbar`.
- Never style native inputs and buttons by hand.
- Global defaults (in `app.config.ts`, don't repeat them per component): form fields `appearance: 'outline'`, snackbar `duration: 3000`.

## Page layout

- Every view starts with `<app-page-header title="…">` (from `shared/`), with action buttons projected inside it (e.g. "Dodaj").
- The view container (`mx-auto max-w-6xl p-6`) comes from `core/shell`, so pages don't repeat it. Form views are centered in `mx-auto max-w-xl` with `<app-page-header title="…" centered />`.
- Navigation: `mat-tab-nav-bar` in the shell's toolbar with dropdown menus grouped by domain module (`Shell.sections`, e.g. `HR`).
- Spacing on a 4px grid through Tailwind classes (`gap-4`, `p-6`, `mt-2`). Form fields in a column with `gap-2`.
- Lists/tables in `mat-card` or directly on the page, consistent within an area.

## Buttons and actions

- The main action: `mat-flat-button` (filled primary). Secondary / cancel: `mat-button`. Destructive: `mat-button` or `mat-icon-button` with an error color through a token.
- Form button order: on the right, `[Anuluj] [Zapisz]`.
- Icon buttons always have an `aria-label`.
- Deleting always needs confirmation.

## States and feedback

- Loading: `mat-progress-bar mode="indeterminate"` at the top of the content while `isLoading()`.
- Empty list: a short text in `text-on-surface-variant` ("Brak pracowników").
- Action success: a snackbar with a short message in the past tense ("Zapisano pracownika").
- HTTP errors: the global interceptor shows a snackbar. Validation errors: `mat-error` under the field.
- Save buttons are blocked while the form is being submitted.

## Text and accessibility

- All text in Polish, consistent terminology, sentence case ("Dodaj pracownika", not "Dodaj Pracownika").
- Dates: `<app-date-field>` (`shared/date-field`) using Material `MatDatepicker` and ISO `yyyy-MM-dd` everywhere (manual typing + Polish calendar).
- Every field has a `mat-label`. Clickable list items are links (`<a routerLink>`) or buttons, so they work from the keyboard.
- Icons: `mat-icon` with Material Icons ligatures.
