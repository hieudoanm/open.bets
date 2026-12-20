# 12 — Operations

See [`AGENTS.md`](../AGENTS.md) and `packages/data/AGENTS.md`.

- **Generated artifacts:** `contract.json`/`contract.d.ts`, `schema/schema.*`,
  sportsbook JSON, `export/` and `dev.db` are script outputs — edit sources,
  not outputs.
- **No transpile:** `packages/*/scripts/*.ts` run natively on Node 26 — don't
  add a transpile step.
- **Prisma 8:** contract-based workflow (`contract emit`, `dbml`); see the
  repo's `prisma-8` skill for contract/migration edits.
- **Sportsbook refresh:** run `pnpm --filter @open-bets/landing
data:premier-league` to rediscover the current CSV from
  `football-data.co.uk/englandm.php` and regenerate the committed JSON.
- **Rollback:** Pages redeploys from `master`; data regenerates via scripts.

---

## Commands

```bash
pnpm install
pnpm typecheck && pnpm lint && pnpm test && pnpm build   # turbo gates
pnpm --filter @open-bets/landing data:premier-league
pnpm --filter @open-bets/data contract:emit
pnpm --filter @open-bets/data dbml
pnpm --filter @open-bets/data import:football-data
pnpm --filter @open-bets/data import:statsbomb
pnpm --filter @open-bets/data export:csv
pnpm --filter @open-bets/data sizes
```

## Conventions

- Node 26.15.1 + pnpm 12.30.1; TS scripts run natively (no transpile).
- Generated artifacts (`contract.*`, `schema.*`, sportsbook JSON, `export/`,
  `dev.db`) come from scripts — never hand-edit.
- Conventional Commits via commitlint; Husky + lint-staged.
- Prisma 8 contract workflow — see repo `prisma-8` skill for edits.

## Debugging

- Sportsbook data issues: re-run `data:premier-league` and inspect the JSON.
- Historical data issues: re-run the relevant importer; check `dev.db`.
- Schema issues: `contract:emit` + `dbml` to regenerate artifacts.
- Site issues: `pnpm --filter @open-bets/landing dev` → `/open.bets`.
