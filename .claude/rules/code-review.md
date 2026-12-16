# Code review

Every review is equally thorough, regardless of the size of the change. We check both the **logic** and the **code itself**. The rules from `principles.md`, `angular.md` and `ui.md` are review criteria: breaking them is a finding.

## Before the review

1. Read the whole diff and the context of the changed files (not only the changed lines).
2. Run `npm run lint`, `npm test`, `npm run build`. Any error or warning is a finding.
3. If the change touches the API contract, compare it with the backend in `../FlareAPI`.

## Logic

- Correctness: does the code do what it should for every input? Edge cases: `null`/`undefined`, empty lists, missing data from the API, very long text, dates and time zones.
- Errors: what happens when an HTTP request fails, times out or returns 4xx/5xx? Is the user informed?
- Concurrency and state: double clicks and double submits, races between requests, stale data after saving (is the list refreshed?).
- Navigation: invalid route params, refreshing the page on a subpage, the back button.
- Security: no `innerHTML` / `bypassSecurityTrust*` without a reason, no secrets in code, validation on input.
- Performance: unnecessary or duplicated requests, heavy computation in the template (use `computed`), a missing `track`.

## The code itself

- Can it be done with less code? Is there duplication, dead code, an unnecessary abstraction, an unnecessary comment?
- Does it follow `angular.md` (signals, `inject`, Signal Forms, `httpResource`, no `changeDetection`, naming without suffixes)?
- Does it follow `ui.md` (Material + tokens, no hardcoded colors, `app-page-header`, states and feedback, Polish text)?
- Types: no `any`, no unnecessary `as` / `!`, types match the backend's DTOs.
- Naming: precise, consistent with the rest of the project, no abbreviations.
- Tests: does new logic have tests? Are the tests meaningful (behavior, not implementation)?

## Reporting results

- A list of findings sorted by severity: **błąd** (wrong behavior, security), **zasada** (breaks the project rules), **sugestia** (simplification or readability).
- Each finding: `file:line`, what is wrong, why, and a concrete fix (preferably code).
- Don't report things the linter already enforces automatically unless the linter didn't run.
- At the end, one sentence of overall assessment. No praise for code that is merely correct.
