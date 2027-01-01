# 12 — Operations

See [`AGENTS.md`](../AGENTS.md) and `packages/data/AGENTS.md`.

- **Generated artifacts:** sportsbook JSON and
  `packages/data/out/premier-league.sqlite` are script outputs — edit sources,
  not outputs.
- **No transpile:** `packages/landing/scripts/*.ts` run natively on Node 26 —
  don't add a transpile step.
- **Python data package:** use uv commands in `packages/data`; do not add Node
  dependencies to that package.
- **Sportsbook refresh:** run
  `pnpm --filter @open.bets/landing data:premier-league` to rediscover the
  current CSV from `football-data.co.uk/englandm.php` and regenerate the
  committed JSON.
- **Historical database refresh:** run `pnpm --filter @open.bets/data ingest` to
  download every linked Premier League season and atomically rebuild SQLite.
- **Rollback:** Pages redeploys from `master`; data regenerates via scripts.

---

## Commands

```bash
pnpm install
pnpm typecheck && pnpm lint && pnpm test && pnpm build   # turbo gates
pnpm --filter @open.bets/landing data:premier-league
pnpm --filter @open.bets/data ingest
pnpm --filter @open.bets/data inspect
pnpm --filter @open.bets/data test
```

## Conventions

- Node 26.15.1 + pnpm 12.30.1; TS scripts run natively (no transpile).
- Python 3.12+ + uv for `packages/data`; Ruff and pytest validate the package.
- Generated artifacts (sportsbook JSON and `out/premier-league.sqlite`) come
  from scripts — never hand-edit.
- Conventional Commits via commitlint; Husky + lint-staged.

## Debugging

- Sportsbook data issues: re-run `data:premier-league` and inspect the JSON.
- Historical database issues: re-run `open-bets-data ingest`, then inspect
  `seasons`, `matches` and `raw_rows` in the generated SQLite file.
- Ingestion coverage issues: use `--seasons 2627,2526` for a small reproducible
  slice before running the full ingest.
- Site issues: `pnpm --filter @open.bets/landing dev` → `/open.bets`.
