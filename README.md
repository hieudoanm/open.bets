# open.bets

[![CI](https://github.com/hieudoanm/open.bets/actions/workflows/ci.yaml/badge.svg?branch=master)](https://github.com/hieudoanm/open.bets/actions/workflows/ci.yaml?branch=master) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**open.bets** is an open-source, bet365-style football sportsbook interface for
exploring historical odds, match results, league tables and market statistics.
It is an educational software and data-visualisation project: **no account,
no payments and no real-money wagering**.

The first data product is an English Premier League coupon powered by the
public CSV files at [football-data.co.uk](https://football-data.co.uk/englandm.php).

![open.bets](packages/landing/public/og.png)

## Screenshots

|                                                                                       |                                                         |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| ![Sportsbook home — Premier League markets](packages/landing/screenshots/01-home.png) | ![Fantasy](packages/landing/screenshots/03-fantasy.png) |
| ![Tournaments](packages/landing/screenshots/04-touraments.png)                        |                                                         |

## Features

- **Historical odds coupon** — latest Premier League matches first, with
  full-time-result and over/under 2.5-goals markets.
- **Demo bet slip** — combine historical decimal prices into a paper
  accumulator, edit a demo stake and inspect potential returns.
- **Match details** — score, xG where available, shots, shots on target,
  corners and opening/closing price movement.
- **League table** — computed from imported results, including points,
  goal difference and five-match form.
- **Market notes** — outcome split, favourite strike rate, goal volume and
  average 1X2 overround.
- **Open data pipeline** — refreshable generated JSON plus a Python/uv
  ingester that builds a 34-season Premier League SQLite database.

## Data

The repository has two Premier League data products:

1. **Full historical SQLite database** — `packages/data` discovers every
   Premier League CSV linked from `football-data.co.uk/englandm.php` and builds
   `packages/data/out/premier-league.sqlite`. The current output covers
   **34 seasons and 12,854 matches** (1993/94 through 2026/27), preserving raw
   CSV rows plus typed result, statistics, corner, xG and Bet365 odds columns.

   ```bash
   pnpm --filter @open-bets/data ingest
   pnpm --filter @open-bets/data inspect
   ```

2. **Current-season static snapshot** — the app imports `E0.csv` for Premier
   League season **2026/2027** from:

   ```text
   https://football-data.co.uk/mmz4281/2627/E0.csv
   ```

   The generated snapshot lives at
   `packages/landing/src/data/premier-league.json` and contains 150 match rows
   at the time it was generated. Refresh it with:

   ```bash
   pnpm --filter @open-bets/landing data:premier-league
   ```

   Pass a season folder explicitly when needed:

   ```bash
   pnpm --filter @open-bets/landing data:premier-league -- 2526
   ```

football-data.co.uk republishes results, statistics and bookmaker odds for
spreadsheet analysis. Keep the source attribution intact and review the
upstream terms before redistributing data commercially.

## Monorepo layout

```text
.
├── packages/
│   ├── landing/  # @open-bets/landing — Next.js static sportsbook UI
│   │   ├── scripts/generate-premier-league-data.ts
│   │   ├── src/components/sportsbook/
│   │   ├── src/data/premier-league.json
│   │   └── src/lib/betting.ts
│   └── data/     # @open-bets/data — Python/uv Premier League SQLite pipeline
├── assets/       # brand/source assets
└── docs/         # product specification and architecture notes
```

The landing package still contains the earlier blog, tournament-browser and
fantasy-football routes as archive/experimental surfaces, but `/` is now the
sportsbook product.

## Get started

Requirements: Node 26, pnpm 12, Python 3.12+ and uv. uv can install a
managed Python interpreter automatically on machines without one.

```bash
pnpm install
pnpm dev
```

Useful validation commands:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Landing-package commands:

```bash
pnpm --filter @open-bets/landing dev
pnpm --filter @open-bets/landing data:premier-league
pnpm --filter @open-bets/landing test
```

Data-package commands:

```bash
pnpm --filter @open-bets/data ingest   # rebuild the full 34-season SQLite output
pnpm --filter @open-bets/data inspect  # print database coverage and table counts
```

Further package detail lives in
[`packages/data/AGENTS.md`](packages/data/AGENTS.md).

## Responsible-use boundary

open.bets is not a bookmaker, does not accept stakes, does not provide betting
advice and is not affiliated with or endorsed by bet365. Prices shown in the
interface are historical data points and may be incomplete or out of date.
The project is intended for software education, interface experimentation and
quantitative analysis.

## License

MIT — see [LICENSE](./LICENSE).
