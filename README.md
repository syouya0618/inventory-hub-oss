# Inventory Hub — OSS Edition

**Count better. Work smarter. Own your data.**

A free, open-source web app for **physical inventory counts (stock-takes)** in small companies, workshops and
warehouses without an IT department: prepare the count, enter quantities on tablets and phones, check, close and
export. It is not an ERP — just the stock-take, done well.

**[Open the live demo](https://syouya0618.github.io/inventory-hub-oss/demo/)** — fictional data, running only in your
browser: what you enter is saved in this browser and never sent to a server, and **Start over** brings the sample data
back. The language (Japanese or English) follows your browser; switch it in _Settings & setup_.

[日本語の README はこちら](README.ja.md)

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/demo-flow-en-static.svg">
  <img src="docs/images/demo-flow-en.svg" width="720" alt="Animated walkthrough with fictional data: import items from a CSV file, scan a barcode and enter the quantity, check differences and duplicate lines, then close the count and download the final CSV.">
</picture>

_In words: (1) import items from a CSV file after checking the preview, (2) scan or type an item code and enter the
quantity — "not counted" is never the same as 0, (3) check what is still not counted and the duplicate lines, (4) close
the count, create the final export and download the CSV._

## Try the demo yourself (about 5 minutes)

The demo is the real app working on fictional data **inside your browser**: no account, no database, nothing is sent to
a server. A guide on its dashboard leads you through **scan → quantity → duplicate check → close and final CSV**, and
**Start over** brings the sample data back at any time.

Open it online with the link at the top of this page, or run it on your own computer: you need
[Node.js](https://nodejs.org/) 22.18 or newer (the LTS version is fine) and a terminal (Mac: "Terminal", Windows:
"PowerShell").

1. Download this repository (green **Code** button → **Download ZIP**, or `git clone`) and open a terminal in the folder.
2. Install: `corepack enable` and then `pnpm install` (if `corepack` is not found: `npm install -g pnpm`)
3. Start: `pnpm build` and then `pnpm start`, then open <http://localhost:3000/demo>

What the demo leaves out: features that need a server — first-run setup and sign-in, users and invitations, changing
your own name and password, the audit-log tamper check and backups — are listed in the demo but work only in a real
installation. The online demo is the same demo built as static files on GitHub Pages, published from `main` after CI
passes.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/dashboard-dark.png">
  <img src="docs/images/dashboard-light.png" width="720" alt="The dashboard with fictional data: progress 9 of 12, metrics, recent lines and the checks before closing.">
</picture>
<p>
  <img src="docs/images/dashboard-phone.png" width="200" alt="The dashboard on a phone">
  <img src="docs/images/entry-phone.png" width="200" alt="Entering a quantity on a phone">
</p>

> **Status: version 0.1.0. Only the browser demo is online (GitHub Pages); the app itself is not deployed anywhere.**
> Every push runs CI: type check, lint, unit and database tests, the
> workflow on a real PostgreSQL 17 server, the Docker Compose stack and end-to-end tests in Chromium. What was tested and
> what was not (for example Safari on real devices): [docs/verification](docs/verification/README.md).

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

This repository has no deploy button; the online demo keeps its data in each visitor's browser and is not a shared
installation. Nothing is deployed for you; follow the steps for the option you choose.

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
