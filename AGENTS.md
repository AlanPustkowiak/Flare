# Flare: frontend

An internal HR/CRM system for the company. An Angular SPA with no SSR. The REST backend is in `../FlareAPI` (Spring Boot + PostgreSQL).

## Commands

| Command          | What it does                               |
| ---------------- | ------------------------------------------ |
| `npm start`      | dev server at http://localhost:4200        |
| `npm run build`  | production build to `dist/flare/browser`   |
| `npm test`       | unit tests (Vitest, single run)            |
| `npm run lint`   | ESLint (TS + templates)                    |
| `npm run format` | Prettier (code, `AGENTS.md` and `.agents`) |

The backend for local work: `cd ../FlareAPI && docker compose up -d && ./mvnw spring-boot:run` (API at :8080).

Before finishing any task: `npm run lint && npm test && npm run build` must pass with no errors or warnings.

## Structure

```
src/app/
  app.ts, app.html, app.config.ts, app.routes.ts   app shell, providers, lazy routes
  core/          app-wide pieces (HTTP interceptors, configuration)
  shared/        small reusable UI components
  features/<area>/
    <area>.ts            API model (types)
    <area>-api.ts        HTTP service of the area
    <area>.routes.ts     the area's routes (lazy)
    <component>/         components of the area
src/theme.scss           Angular Material theme (the single source of colors)
src/styles.css           Tailwind + Material token mapping
proxy.conf.json          /api → http://localhost:8080 for `npm start`
```

A new area of the system (e.g. clients, leave) means a new folder in `features/` with its own `*.routes.ts`, plugged into `app.routes.ts` with `loadChildren`.

## Rules

The detailed rules are in `.agents/rules/` and load automatically:

- `principles.md`: general principles (minimal code, quality, language)
- `angular.md`: Angular 22 / TypeScript 6 standards
- `ui.md`: the UI design system
- `code-review.md`: how to do code review

## Working with the backend

Before changing `../FlareAPI`, read `../FlareAPI/AGENTS.md` and `../FlareAPI/.agents/rules/`. They don't load automatically from this repo. Change the API contract (endpoints, DTOs, status codes) on both sides in a single step, and keep the TS types in `features/*/<area>.ts` in sync with the DTOs.
