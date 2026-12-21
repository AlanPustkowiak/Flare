# General principles

## As little code as possible

- Write the smallest amount of code that solves the problem clearly and correctly. Fewer lines mean fewer bugs and less to maintain.
- Use what the framework and libraries already provide before writing your own code (global defaults instead of repeated options, built-in validators, interceptors instead of repeated `catch`).
- No abstractions "for the future": no generic base classes, wrappers, factories or configuration that nothing uses yet. Extract shared code on the second real use, not before.
- No dead code: unused imports, variables, methods, files, commented-out code.
- No duplication: the same logic or markup in two places means extract it or simplify it.

## Comments

- By default, none. The code explains itself through names and structure.
- A comment only explains **why** when it isn't obvious (a workaround for a library bug, a business requirement, a deliberate non-standard choice).
- No comments that restate the code, no JSDoc on obvious methods, no section headers, no TODOs without a ticket.

## Quality

- Always follow current best practices and the official recommendations of the newest versions of the language and framework. When something has a newer, recommended API, use it.
- Never hide errors: no empty `catch`, no silently swallowed promises.
- Every change leaves the code at least as clean as it was (boy-scout rule), but without unrelated refactors mixed into the same change.
- Tests for logic (services, validation, non-trivial components). Test behavior, not implementation.

## Language

- Code, identifiers, commits and docs in the repo: English.
- Text visible to the user: Polish, consistent terminology (e.g. always "Departament", "Pracownik").
