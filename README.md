# Inventory Hub — OSS Edition

**Count better. Work smarter. Own your data.**

A free, open-source web app for **physical inventory counts (stock-takes)** in small companies, workshops and
warehouses without an IT department: prepare the count, enter quantities on tablets and phones, check, close and
export. It is not an ERP — just the stock-take, done well.

[日本語の README はこちら](README.ja.md)

![Dashboard (dark)](docs/images/dashboard-dark.png)

| Light theme                                           | Phone                                     |
| ----------------------------------------------------- | ----------------------------------------- |
| ![Dashboard (light)](docs/images/dashboard-light.png) | ![Phone](docs/images/dashboard-phone.png) |

> **Status: V1 release candidate, not deployed anywhere.** What was tested, and what was not, is listed in
> [docs/verification](docs/verification/README.md).

## Try it in 3 steps (about 5 minutes)

You need [Node.js](https://nodejs.org/) 22.18 or newer (the LTS version is fine) and a terminal
(Mac: "Terminal", Windows: "PowerShell").

1. Download this repository (green **Code** button → **Download ZIP**, or `git clone`) and open a terminal in the folder.
2. Install: `corepack enable` and then `pnpm install` (if `corepack` is not found: `npm install -g pnpm`)
3. Start: `pnpm build` and then `pnpm start`, then open <http://localhost:3000/demo>

You now see the dashboard with fictional sample data. The demo runs only inside your browser; nothing is sent to a server.

**Use it with your team on one PC (about 15 minutes):** copy `env.example` to `.env.local` (it already contains
`DATABASE_URL=pglite:./data/inventory-hub`), run `pnpm build` and `pnpm start`, open <http://localhost:3000> and enter the
setup code printed in the terminal to create the administrator. Step-by-step guide with screenshots:
[docs/quickstart](docs/quickstart/README.md).

## What it does

- **Count sessions**: open → closed → exported (final, read-only). Reopen before export; deleted sessions can be restored.
- **Fast entry** on iPad and phone: suggestions from the item list, +/− buttons, continuous entry. "Not counted" is never
  mixed up with 0.
- **Barcodes** with the camera or from a photo; typing is always possible. No cloud OCR.
- **Several people at once**: changes show up on other devices within seconds; conflicting edits are shown, never
  silently overwritten; double taps never create duplicates.
- **Items, categories, locations, units** editable on screen; **CSV import with a preview** (UTF-8 / Shift_JIS).
- **Exports**: CSV (Excel-friendly) or JSON from a frozen snapshot; every download is identical.
- **Roles** admin / worker / viewer, enforced by the server and the database. Tamper-evident **audit log**. **Backups**.
- Japanese / English, dark / light theme, installable as an app (PWA), accessible (WCAG AA checks).

## Costs

The software is free. You only pay for the place where it runs:

| Where it runs                                     | Cost per month (checked 2026-12-02)                                       |
| ------------------------------------------------- | ------------------------------------------------------------------------- |
| A PC or NAS you already have (embedded database)  | 0 (electricity only)                                                      |
| Your own server with Docker (PostgreSQL included) | 0 (hardware and electricity)                                              |
| Free tier of a database host + a Node.js host     | 0 and up — free tiers sleep, have size limits and may forbid business use |

Details and the limits of each provider: [docs/deployment](docs/deployment/README.md) and
[cloud.md](docs/deployment/cloud.md). The embedded database suits one server and a small team; use PostgreSQL for
larger teams or important data. Quantities are whole numbers; one organisation per installation.

## Deploying (steps only)

This repository has no deploy button and no hosted demo. Nothing is deployed for you; follow the steps for the option
you choose.

**Your own server with Docker Compose** ([details](docs/deployment/self-hosting.md)):

1. Install Docker (with Compose) on the server.
2. Copy `env.example` to `.env` and set `POSTGRES_PASSWORD` and `RUNTIME_DB_PASSWORD` (long, letters and digits only).
3. Run `docker compose up -d --build`.
4. Run `docker compose logs app`, copy the setup code and open `http://<server>:3000` to create the administrator.
5. For phones and tablets with the camera, put an HTTPS reverse proxy (for example Caddy) in front.

**A cloud host** ([details](docs/deployment/cloud.md)):

1. Create a PostgreSQL database and copy its direct connection string.
2. On a host that runs Node.js 22.18+, set `DATABASE_URL`, `PUBLIC_ORIGIN` and, behind the host's proxy, `TRUST_PROXY=true`.
3. Build with `pnpm install` and `pnpm build`, start with `pnpm start` (or use the `Dockerfile`).
4. Create the administrator with the setup code from the host's log.
5. Set up regular backups ([backup-restore.md](docs/deployment/backup-restore.md)).

## Your data

Your data stays in **your** database (a folder on your PC or your PostgreSQL). No telemetry, no calls to third parties
from the browser. Backups are files you keep yourself.

## Documentation

| Topic                                       |                                                                                                 |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Quick start                                 | [docs/quickstart](docs/quickstart/README.md)                                                    |
| Using the app                               | [docs/user-guide](docs/user-guide/README.md)                                                    |
| Deployment, configuration, costs            | [docs/deployment](docs/deployment/README.md), [configuration](docs/deployment/configuration.md) |
| Customising (fields, colours, languages)    | [docs/customization](docs/customization/README.md)                                              |
| Working with AI assistants                  | [docs/ai-guide](docs/ai-guide/README.md)                                                        |
| Architecture, database, security, decisions | [docs/architecture](docs/architecture/README.md)                                                |
| Troubleshooting                             | [docs/troubleshooting](docs/troubleshooting/README.md)                                          |
| Verification results                        | [docs/verification](docs/verification/README.md)                                                |

## Development

```bash
pnpm typecheck && pnpm lint && pnpm test   # unit + database tests on a real PostgreSQL engine (PGlite)
pnpm test:e2e                              # Playwright end-to-end tests (builds first)
pnpm verify                                # everything, with a summary
```

See [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md).

## Support, security, license

- Questions and bugs: the repository's issue tracker. Security reports: [SECURITY.md](SECURITY.md).
- License: **MIT** — see [LICENSE](LICENSE). Third-party components: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
