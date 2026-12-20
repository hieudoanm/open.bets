# 06 — API Specification

`open.bets` is a static site plus data packages — no owned HTTP API.

## Package scripts (`@open-bets/landing`)

- `data:premier-league` — discover the current Premier League CSV linked from
  `football-data.co.uk/englandm.php` and regenerate the static season JSON.

## Package scripts (`@open-bets/data`)

- `contract:emit` — Prisma contract → `contract.json`/`contract.d.ts`.
- `dbml` — schema → DBML diagrams (SVG/PNG).
- `import:football-data`, `import:statsbomb` — ingest sources.
- `export:csv` — SQLite → CSV exports.
- `sizes` — database size report.

## Site routes

`/` sportsbook, `/touraments/` + `/touraments/[tournament]/[year]` +
`/knock-out`, `/fantasy/`, `/blog/` + `/blog/series/` + post slugs.
