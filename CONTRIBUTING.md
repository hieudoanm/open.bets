# Contributing to open.bets

Thanks for contributing to open.bets, an open-source football odds explorer and
educational sportsbook interface. The project does not provide real-money
wagering and is not affiliated with bet365.

## Setup

```bash
git clone https://github.com/hieudoanm/open.bets.git
cd open.bets
pnpm install
```

Requires Node.js 26 (`.nvmrc`) and pnpm 12; the workspace is driven by
Turborepo.

## Checks

Run before opening a pull request:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

## Conventions

- Work happens inside `packages/*`; read the package's `AGENTS.md` first.
- Scripts are TypeScript run natively by Node — do not add a transpile step.
- Never edit generated artefacts (`contract.json`, `schema/schema.*`, sportsbook
  JSON, `export/`, `dev.db`); change the source and regenerate.
- Commit messages must follow conventional commits (commitlint enforced).

## Sportsbook data

Refresh the committed Premier League snapshot with:

```bash
pnpm --filter @open-bets/landing data:premier-league
```

The script discovers the current `E0.csv` link from
`football-data.co.uk/englandm.php` and writes compact JSON consumed by the
static interface.

## Historical data imports

Importers live in `packages/data/scripts/` and are idempotent — safe to
re-run:

```bash
pnpm --filter @open-bets/data import:football-data   # football-data.co.uk CSVs
pnpm --filter @open-bets/data import:statsbomb       # StatsBomb open data (~1.3 GB stream)
pnpm --filter @open-bets/data export:csv             # dump tables to export/
```
