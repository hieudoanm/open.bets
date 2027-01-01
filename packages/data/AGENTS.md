# AGENTS.md — packages/data

Python + uv Premier League data pipeline. This package replaced the former
TypeScript implementation.

## Structure

- `src/open_bets_data/football_data.py` — source discovery, CSV
  download/parsing, and typed normalization.
- `src/open_bets_data/db.py` — SQLite schema, atomic output build, and
  inspection.
- `src/open_bets_data/cli.py` — `open-bets-data ingest|inspect` CLI.
- `tests/` — pytest coverage; no network access required.
- `out/premier-league.sqlite` — generated output database (gitignored).

## Commands

```bash
uv sync
uv run open-bets-data ingest
uv run open-bets-data inspect
uv run pytest
uv run mypy src tests
uv run ruff check .
uv run ruff format --check .
```

Workspace wrappers:

```bash
pnpm --filter @open.bets/data ingest
pnpm --filter @open.bets/data test
pnpm --filter @open.bets/data lint
```

## Conventions

- Runtime dependencies should remain unnecessary unless there is a clear
  benefit; the ingester currently uses only the Python standard library.
- Preserve all source CSV data in `raw_rows`; add normalized columns only when
  they are stable and useful across seasons.
- The SQLite file is generated atomically. Do not edit or commit it.
- The pnpm `package.json` exists only to integrate uv commands into Turborepo;
  do not add Node dependencies to this package.
- Validate with `pnpm --filter @open.bets/data typecheck`,
  `pnpm --filter @open.bets/data lint`, and
  `pnpm --filter @open.bets/data test`.
