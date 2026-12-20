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
- **FR-6** Preserve the Prisma 8/SQLite data platform, schema diagrams, CSV
  exports and importer scripts in `packages/data`.
- **FR-7** Clearly disclose that the project is an unaffiliated open-source
  demo and does not offer real-money wagering.

## Non-functional requirements

- **NFR-1** Node 26.15.1 + pnpm 12.30.1 + Turborepo; `pnpm
typecheck`/`lint`/`test`/`build` green.
- **NFR-2** Scripts in `packages/*/scripts/` are TypeScript run natively by
  Node — no transpile step.
- **NFR-3** Generated artifacts (`contract.json`, `schema.*`, Premier League
  JSON, `export/`, `dev.db`) come from scripts — edit sources, not outputs.
- **NFR-4** Static export only for the landing site.
