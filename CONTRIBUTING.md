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

Requires Node.js 26 (`.nvmrc`), pnpm 12, Python 3.12+ and uv; the workspace
is driven by Turborepo.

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
- Landing scripts are TypeScript run natively by Node — do not add a
  transpile step. `packages/data` is Python and uses uv.
- Never edit generated artefacts (sportsbook JSON and
  `packages/data/out/premier-league.sqlite`); change the source and regenerate.
- Commit messages must follow conventional commits (commitlint enforced).

## Sportsbook data

Refresh the committed Premier League snapshot with:

```bash
pnpm --filter @open-bets/landing data:premier-league
```

The script discovers the current `E0.csv` link from
`football-data.co.uk/englandm.php` and writes compact JSON consumed by the
static interface.

## Historical Premier League database

The Python ingester in `packages/data` downloads every Premier League CSV linked
from `football-data.co.uk/englandm.php` and atomically rebuilds SQLite:

```bash
pnpm --filter @open-bets/data ingest   # all 34 seasons
pnpm --filter @open-bets/data inspect  # coverage and table counts
```

The generated database is gitignored and reproducible from source.
