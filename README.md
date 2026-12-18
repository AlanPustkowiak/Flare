<p align="center">
  <img src="src/assets/Logo.png" alt="Flare" width="120">
</p>

<h1 align="center">Flare</h1>

<p align="center">
  An internal HR/CRM system: employees, departments and, soon, clients and leave, all in one place.
</p>

<p align="center">
  <img alt="Angular 22" src="https://img.shields.io/badge/Angular-22-dd0031?logo=angular&logoColor=white">
  <img alt="TypeScript 6" src="https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white">
  <img alt="Material 3" src="https://img.shields.io/badge/Material-3-757575?logo=materialdesign&logoColor=white">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white">
  <img alt="Vitest" src="https://img.shields.io/badge/tested_with-Vitest-6e9f18?logo=vitest&logoColor=white">
</p>

---

This is the **frontend** of Flare, an Angular single-page app. The REST API lives in
[FlareAPI](https://github.com/AlanPustkowiak/FlareAPI) (Spring Boot + PostgreSQL).

## Features

- **Login** with a session cookie and CSRF protection. Every page except `/login` requires a signed-in user, and after login you return to the page you were sent from
- **Welcome page** at `/`
- **Employees:** a list with search, filters (status, department), sorting and server-side pagination; adding, editing and deleting with confirmation
- **Departments:** a list, adding, editing and deleting (blocked while a department still has employees)
- Clear error messages: API errors in the `ProblemDetail` format are shown as readable Polish messages

The UI is in Polish.

## Tech stack

| Area      | Choice                                                                    |
| --------- | ------------------------------------------------------------------------- |
| Framework | Angular 22: zoneless, standalone components, signals, lazy routes, no SSR |
| Forms     | Signal Forms                                                              |
| Data      | `httpResource` + `HttpClient`                                             |
| UI        | Angular Material 3 (custom orange/graphite theme) + Tailwind CSS 4        |
| Quality   | ESLint (angular-eslint), Prettier, Vitest                                 |

## Getting started

**Requirements:** Node.js (current LTS or newer) and a running [FlareAPI](https://github.com/AlanPustkowiak/FlareAPI) on `localhost:8080`.

```bash
# 1. Start the backend (in the FlareAPI repo)
docker compose up -d && ./mvnw spring-boot:run

# 2. Start the frontend (in this repo)
npm install
npm start
```

Open http://localhost:4200 and sign in with the admin account from the backend's `.env`
(`FLARE_ADMIN_EMAIL` / `FLARE_ADMIN_PASSWORD`).

In development, `proxy.conf.json` forwards `/api` to `http://localhost:8080`, so the app and the API
share one origin and need no CORS.

## Scripts

| Command          | What it does                             |
| ---------------- | ---------------------------------------- |
| `npm start`      | dev server at http://localhost:4200      |
| `npm run build`  | production build to `dist/flare/browser` |
| `npm test`       | unit tests (Vitest, single run)          |
| `npm run lint`   | ESLint for TypeScript and templates      |
| `npm run format` | Prettier                                 |

## Project structure

```
src/app/
  core/                app-wide pieces: auth, shell (top bar + layout), HTTP error handling
  shared/              small reusable UI components
  features/<area>/     one folder per business area (employees, departments, auth, home)
    <area>.ts          API types
    <area>-api.ts      HTTP service
    <area>.routes.ts   lazy routes of the area
    <component>/       components of the area
src/theme.scss         Material theme, the single source of colors
src/styles.css         Tailwind + Material token mapping
```

## Roadmap

- [x] Backend cleanup: `ProblemDetail` errors, pagination, first and last name split
- [x] Login, sessions, welcome page
- [ ] User menu, password change, admin password reset
- [ ] Org structure: managers, employee profiles, org chart, permissions by role
- [ ] CRM: clients, contact persons, activity history
- [ ] Employee records: contracts, documents, medical exams and training
- [ ] Leave and absences: requests, approvals, team calendar
- [ ] Dashboard with widgets on the welcome page
