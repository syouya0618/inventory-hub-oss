# ADR 0011 — Demo mode runs entirely in the browser

## Decision

`/demo` uses `src/client/demo/demo-port.ts`, an implementation of the same `DataPort` interface as the real API, over
fictional data (`seed.ts`) stored in the visitor's `localStorage`. It reuses the domain modules (validation, permissions,
statistics, duplicate grouping, CSV/JSON export, CSV import planner). It makes **no API calls** (checked in a browser by
recording network requests: 0 requests to `/api`; `tests/e2e/demo-and-ui.spec.ts` automates this but has not been run by
the Playwright runner yet — see docs/verification), needs no account or database, and can be reset in _Settings_.

## Consequences

Anyone can try the full workflow safely; demo data can never mix with shared data. User management, audit verification and
backups are server features and are shown as unavailable in the demo.
