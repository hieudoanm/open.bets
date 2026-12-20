# 06 — API Specification

`open.bets` is a static site plus data packages — no owned HTTP API.

## Package scripts (`@open-bets/landing`)

- `data:premier-league` — discover the current Premier League CSV linked from
  `football-data.co.uk/englandm.php` and regenerate the static season JSON.

## Package scripts (`@open-bets/data`)

- `ingest` — discover/download every Premier League CSV and atomically rebuild
  `out/premier-league.sqlite`; `--seasons 2627,2526` limits development runs.
- `inspect` — print table counts, database size, metadata and season coverage.
- `test`/`lint` — pytest and Ruff through uv.

## Site routes

`/` sportsbook, `/touraments/` + `/touraments/[tournament]/[year]` +
`/knock-out`, `/fantasy/`, `/blog/` + `/blog/series/` + post slugs.
