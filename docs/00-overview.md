# 00 — Overview

Product vision and scope for `open.bets`.

- **What it is:** an open-source, educational sportsbook interface backed by
  open football data — plus the historical football data platform and archived
  analysis routes inherited from the original Soccers project.
- **Why it exists:** make bookmaker-style football odds, results, market
  margins and match statistics explorable without real-money wagering.
- **Surfaces:** `packages/landing` (Next.js sportsbook and archived routes),
  `packages/data` (Prisma 8/SQLite data platform), `assets/`.
- **Scope boundary:** static-export site — no server runtime, no accounts, no
  payments and no real-money betting; data is baked in at build time.
