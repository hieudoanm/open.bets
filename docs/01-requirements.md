# 01 — Requirements

## Functional requirements

- **FR-1** Discover and ingest the current Premier League CSV linked from
  `football-data.co.uk/englandm.php` into a compact static JSON dataset.
- **FR-2** Render `/` as a bet365-style sportsbook coupon with full-time-result
  and total-goals markets, historical opening/closing prices and match detail
  panels.
- **FR-3** Provide a demo paper bet slip with mutually exclusive market
  selections, combined decimal odds, stake input and potential-return maths.
- **FR-4** Derive and render the Premier League table, outcome split, market
  overround and season summary statistics from the imported results.
- **FR-5** Preserve the archived `/touraments`, `/fantasy` and `/blog` routes.
- **FR-6** Ingest every Premier League season linked from football-data.co.uk
  into a reproducible typed SQLite database while preserving raw CSV rows.
- **FR-7** Clearly disclose that the project is an unaffiliated open-source
  demo and does not offer real-money wagering.

## Non-functional requirements

- **NFR-1** Node 26.15.1 + pnpm 12.30.1 + Python 3.12+ + uv + Turborepo; `pnpm
typecheck`/`lint`/`test`/`build` green.
- **NFR-2** Landing scripts are TypeScript run natively by Node — no transpile
  step. Data-platform code is Python managed by uv.
- **NFR-3** Generated artifacts (Premier League JSON and
  `packages/data/out/premier-league.sqlite`) come from scripts — edit sources,
  not outputs.
- **NFR-4** Static export only for the landing site.
