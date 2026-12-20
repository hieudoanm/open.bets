---
title: 'How to measure corner betting safety'
description: >
  The methodology behind the open.bets Premier League corner study: data
  coverage, Wilson confidence bounds, consistency checks, limitations and a
  price-first checklist.
author: hieudoan
date: '2026-12-20T12:00'
order: 3
tags: [football, analysis, corners, premier-league, betting]
---

# How to measure corner betting safety

> **Bottom line:** a safe bet and a good bet are different things. This project
> can measure historical safety from results data, but it cannot measure value
> without corner odds. The correct workflow is: estimate probability, compare it
> with the bookmaker price, then decide.

## Dataset

The analysis downloads the five most recent Premier League CSV files linked from
[football-data.co.uk/englandm.php](https://football-data.co.uk/englandm.php).
For the current run that is **2022/23–2026/27**, covering **1670 completed
matches**. A match enters the sample only when both home and away corner counts
are present.

The current season is incomplete. That is intentional: it keeps the study
current, but it also means the final season should be treated as a smaller
sample inside the wider five-season window.

## What "safe" means

A market is treated as safer when it has:

1. **A high raw hit rate** across the full sample.
2. **A high Wilson lower bound**, which penalises small samples.
3. **Season-to-season consistency**, rather than one isolated hot year.
4. **A sensible sample size** — usually at least 100 team-match observations for
   the main rankings.

The Wilson interval answers a simple question: if the observed hit rate is 90%,
how confident can we be that the underlying probability is still high after
accounting for sample size? A 45/50 record looks excellent, but a 150/167 record
carries much more information.

## Why low lines dominate

The safest lines are usually boring. Over 1.5 team corners hits far more often
than over 4.5 team corners, and under 14.5 total corners hits far more often
than under 10.5. That does not make them better bets. Bookmakers know the same
distribution and shorten the price.

This is why the main study separates three tiers:

- **Ultra-safe:** very high hit rate, likely very short price.
- **Realistic safety:** still reliable, but at a line a bookmaker may actually
  price near even money or better in some matchups.
- **Price-seeking:** lower hit rate, only useful when the odds compensate for
  the extra risk.

## What the data cannot tell us

- **No corner odds:** football-data.co.uk has match-result and goals odds, but
  not historical corner prices.
- **No in-play timing:** a corner in the first minute counts the same as one in
  stoppage time.
- **No game state:** teams chasing a match often win more corners, but the CSV
  does not say when they were trailing.
- **No corner quality:** shots, goals or xG generated from corners are
  unavailable.
- **No player availability:** rotations, injuries and tactical changes are
  outside the dataset.
- **Promoted-team instability:** smaller samples can look strong without being
  predictive.

## Price-first checklist

Before betting any corner angle:

1. Convert the bookmaker price to implied probability: `1 / decimal odds`.
2. Compare it with the historical hit rate and, preferably, the Wilson lower
   bound.
3. Check venue: home and away corner profiles are materially different.
4. Check opponent suppression or concession, not just the selected team's
   corners-for average.
5. Check whether the current season agrees with the five-season baseline.
6. Treat the bet as negative or no value if the implied probability is higher
   than the realistic probability.

## Reproducibility

The generated dataset lives at `src/data/premier-league-corner-analytics.json`.
Rebuild it with:

```bash
pnpm --filter @open-bets/landing data:corner-analytics
```

The script downloads the source CSVs, recomputes every table, rewrites this
series, and leaves an audit trail in git. The analysis is educational and does
not place or encourage real-money wagers.
