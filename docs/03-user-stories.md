# 03 — User Stories

- **As a football data explorer**, I want to inspect historical bookmaker prices
  beside results and match statistics. _Acceptance:_ `/` renders a coupon with
  opening/closing odds and expandable match details.
- **As a learner**, I want to understand accumulator maths without wagering.
  _Acceptance:_ the demo slip combines decimal odds and shows potential return
  while stating that no bet is placed.
- **As a market analyst**, I want summary statistics. _Acceptance:_ `/` derives
  the league table, outcome split, goal rate, favourite strike rate and 1X2
  overround from completed matches.
- **As a football fan**, I want to browse archived tournaments and analysis.
  _Acceptance:_ `/touraments`, `/fantasy` and `/blog` continue to render.
- **As a maintainer**, I want a reproducible database build. _Acceptance:_
  `pnpm --filter @open.bets/data ingest` downloads every season and atomically
  rebuilds `out/premier-league.sqlite`.
- **As a researcher**, I want typed analytics fields without losing source data.
  _Acceptance:_ `matches` exposes stable typed columns and `raw_rows` preserves
  ordered CSV values for every ingested match.
