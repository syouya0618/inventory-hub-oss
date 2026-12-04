# ADR 0011 — Demo mode runs entirely in the browser

## Decision

`/demo` uses `src/client/demo/demo-port.ts`, an implementation of the same `DataPort` interface as the real API, over
fictional data (`seed.ts`) stored in the visitor's `localStorage`. It reuses the domain modules (validation, permissions,
statistics, duplicate grouping, CSV/JSON export, CSV import planner). It makes **no API calls** (checked in a browser by
recording network requests: 0 requests to `/api`; `tests/e2e/demo-and-ui.spec.ts` automates this and runs in CI on
Chromium — see docs/verification), needs no account or database, and can be reset in _Settings_ or from the demo guide.

## Keeping the demo honest

- **Every operation is classified.** `src/client/demo/capabilities.ts` marks each `DataPort` operation `"demo"` or
  `"server-only"`; the type check fails until a new operation is classified, and `tests/unit/demo-guide.test.ts` checks
  that the demo refuses exactly the server-only ones (`demo_unavailable`).
- **The main path is guided and tested.** The demo dashboard shows a guide — scan and count → review duplicates → close,
  finalise and export CSV — whose step states come from the same statistics as the dashboard (`src/client/demo/guide.ts`).
  The e2e test walks this path, downloads the final CSV, starts over, and fails on any request to `/api` or another host.
- **Differences are named.** The guide lists what needs a server: first-run setup and sign-in, users and invitations,
  changing your own name and password, the audit-log tamper check, and backups.
- **Pull requests keep it in step.** The PR template asks whether the demo was updated (or why not); a CI job checks the
  answer (CONTRIBUTING.md).

## Publishing the demo (proposal — nothing is published)

Safest option, reusing what exists: run the normal app **without `DATABASE_URL`** ("demo-only" mode) on any Node.js host.
Checked locally on the production build (2026-12-03): `/`, `/login`, `/setup` and `/app` redirect to `/welcome`;
`POST /api/v1/setup`, `POST /api/v1/auth/login` and `GET /api/v1/sessions` answer 503 `not_configured`; no database or
data folder is created. Visitors' changes stay in their own browser and **Start over** resets them. Set no secrets, no
`DATABASE_URL`, no paid add-ons; a free tier that sleeps is fine for a demo. **Safety condition:** some hosts set
`DATABASE_URL` by themselves when a database add-on is attached — then the "demo" would be a shared installation waiting
for its first administrator. Attach no database, and after every deployment check that `/api/v1/health` answers
`"mode":"demo-only"`. Afterwards link the URL at the top of the README.

Not supported today: a static export (for example GitHub Pages). The demo layout reads the language and theme cookies on
the server (`force-dynamic`), and the app has API routes; a static build would need a separate client-only entry point.

## Consequences

Anyone can try the full workflow safely; demo data can never mix with shared data. User management, audit verification and
backups are server features and are shown as unavailable in the demo.
