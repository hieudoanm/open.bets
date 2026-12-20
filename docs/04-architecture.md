# 04 — Architecture

- **`packages/landing`** (`@open-bets/landing`) — Next.js static-export site.
  `/` is the open.bets sportsbook; the blog, `/touraments` and `/fantasy` are
  archived/experimental routes. A generation script discovers the Premier
  League CSV from `football-data.co.uk/englandm.php` and writes compact JSON.
- **`packages/data`** (`@open-bets/data`) — Prisma 8 contract + SQLite
  (`dev.db`), importers (football-data, StatsBomb), migrations, `export/` CSVs
  and schema diagrams; TypeScript scripts run natively by Node.
- **Toolchain** — pnpm workspaces + Turborepo; Node runs TS scripts directly
  (no transpile).

## Data flow

```
football-data.co.uk/englandm.php ──► generate-premier-league-data.ts
                                          │ compact season JSON
                                          ▼
                         packages/landing static sportsbook UI

external historical sources ──► packages/data importers ──► SQLite (Prisma 8)
                                       │ contract emit / dbml / export:csv
                                       ▼
                         schema.* diagrams + CSV exports + dev.db
```

---

## Packages

| Package            | Role                                                                    |
| ------------------ | ----------------------------------------------------------------------- |
| `packages/landing` | `@open-bets/landing` — static sportsbook, blog, tournaments and fantasy |
| `packages/data`    | `@open-bets/data` — Prisma 8 contract, SQLite db, importers and exports |

## Key decisions

- **Static-first:** all sportsbook data is baked into the export — no runtime
  server, account system, payment flow or client ingestion.
- **Educational-only wagering UX:** the interface reproduces sportsbook
  interaction patterns with paper slips and explicit non-affiliation/no-money
  notices.
- **Prisma 8 contract workflow:** schema changes flow through `contract emit`
  and migrations, not hand-edited outputs.
- **Notebook-backed archive:** historical blog claims link runnable `.mars`
  documents for reproducibility.
