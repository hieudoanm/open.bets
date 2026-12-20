# `@open-bets/data`

Python + uv data pipeline for the open.bets sportsbook demo.

The package downloads every Premier League CSV linked from
[football-data.co.uk/englandm.php](https://football-data.co.uk/englandm.php),
from 1993/94 through the current season, and writes a reproducible SQLite database to:

```text
packages/data/out/premier-league.sqlite
```

## Requirements

- Python 3.12 or newer
- [uv](https://docs.astral.sh/uv/)

## Commands

Run from `packages/data`:

```bash
uv sync                              # install the locked Python environment
uv run open-bets-data ingest         # download every season and rebuild SQLite
uv run open-bets-data inspect        # summarize the generated database
uv run pytest                        # run tests
uv run mypy src tests                # typecheck
uv run ruff check .                  # lint
uv run ruff format --check .         # check formatting
```

The same commands are exposed to the pnpm/Turborepo workspace:

```bash
pnpm --filter @open-bets/data ingest
pnpm --filter @open-bets/data inspect
pnpm --filter @open-bets/data test
```

For a faster partial rebuild while developing:

```bash
uv run open-bets-data ingest --seasons 2627,2526
```

## Database schema

The generated database deliberately has two lanes:

1. `matches` — stable typed columns for results, match statistics, xG, corners,
   cards, shots, and Bet365 opening/closing odds.
2. `raw_rows` — every accepted CSV row as an ordered JSON array, preserving the
   source values even when older seasons have sparse or changing columns.

Supporting tables:

- `seasons` — source URL, CSV headers, SHA-256, match counts, and coverage dates
- `ingest_runs` — ingestion audit history for the generated database
- `metadata` — schema version, source attribution, and generation timestamp

The output database is a generated artifact and is gitignored. Rebuild it with
`uv run open-bets-data ingest` rather than editing it manually.

## Data attribution

Data source: [football-data.co.uk](https://football-data.co.uk/). The upstream
CSV notes describe the data as provided for personal research/educational use;
review upstream terms before redistributing or commercializing derived data.
