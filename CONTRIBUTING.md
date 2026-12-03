# Contributing

Thank you for helping! Issues and pull requests are welcome in Japanese or English.

## Setup

```bash
corepack enable
pnpm install
pnpm dev          # http://localhost:3000/demo (no database needed; `pnpm build && pnpm start` is the verified path)
```
For shared mode locally: `cp env.example .env.local` (embedded database) and restart.

## Before opening a pull request

```bash
pnpm typecheck && pnpm lint && pnpm test && pnpm build
pnpm test:e2e            # if you touched UI or API behaviour (E2E_BROWSER_CHANNEL=chrome uses your installed Chrome)
pnpm check:secrets && pnpm check:docs
```

If you changed SQL, locking or the Docker setup, also run (each creates a throwaway environment and removes it again):

```bash
pnpm test:postgres:local # the suite on a real PostgreSQL server (needs initdb, pg_ctl, psql on PATH)
pnpm smoke:compose       # build and start the Compose stack in a separate project, check restart persistence
```

- Add or update tests: domain logic → `tests/unit`, database rules → `tests/db`, user flows → `tests/e2e`.
- Database changes: new migration file only; never edit applied ones.
- New UI text: add keys to both `src/i18n/ja.ts` and `src/i18n/en.ts`.
- Keep the design system: CSS variables in `src/app/globals.css`; check dark/light and phone width.
- Update docs when behaviour changes (`pnpm check:docs` catches broken links and unknown commands).
- Use fictional data only in fixtures, screenshots and examples.

## Commit messages

Short imperative summary (`Add lot field to CSV export`), details in the body if needed.

## Code of conduct

Be respectful and constructive. Harassment is not tolerated.

## License of contributions

By contributing you agree that your contribution is licensed under the project's license (see LICENSE; MIT candidate).
