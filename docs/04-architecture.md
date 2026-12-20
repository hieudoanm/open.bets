# 04 — Architecture

- **`packages/landing`** (`@open-bets/landing`) — Next.js static-export site.
  `/` is the open.bets sportsbook; the blog, `/touraments` and `/fantasy` are
  archived/experimental routes. A generation script discovers the Premier
  League CSV from `football-data.co.uk/englandm.php` and writes compact JSON.
- **`packages/data`** (`@open-bets/data`) — Python + uv ingestion package. It
  discovers every Premier League `E0.csv` season, parses sparse legacy CSVs,
  normalizes stable match/statistics/odds fields, preserves raw rows, and
  atomically writes `out/premier-league.sqlite` using the Python standard
  library.
- **Toolchain** — pnpm workspaces + Turborepo; Node runs landing TS scripts
  directly (no transpile), while uv manages the Python environment.

## Data flow

```
football-data.co.uk/englandm.php ──► generate-premier-league-data.ts
                                          │ compact current-season JSON
                                          ▼
                         packages/landing static sportsbook UI

football-data.co.uk/englandm.php ──► packages/data Python ingester
                                          │ typed rows + preserved raw CSV rows
                                          ▼
                         packages/data/out/premier-league.sqlite
```

---

## Packages

| Package            | Role                                                                    |
| ------------------ | ----------------------------------------------------------------------- |
| `packages/landing` | `@open-bets/landing` — static sportsbook, blog, tournaments and fantasy |
| `packages/data`    | `@open-bets/data` — Python/uv Premier League SQLite pipeline            |

## Key decisions

- **Static-first:** all sportsbook data is baked into the export — no runtime
  server, account system, payment flow or client ingestion.
- **Educational-only wagering UX:** the interface reproduces sportsbook
  interaction patterns with paper slips and explicit non-affiliation/no-money
  notices.
- **Python data pipeline:** the ingestion package uses uv and the Python
  standard library; no ORM or Node runtime is required for the historical
  database.
- **Raw plus normalized storage:** `raw_rows` preserves ordered source CSV
  values, while `matches` exposes typed columns useful for analysis.
- **Generated analysis archive:** corner-analytics posts are regenerated from
  the same script that writes their underlying JSON dataset.
