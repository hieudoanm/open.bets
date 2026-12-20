# open.bets — Product Specification

Product strategy · Functional requirements · Architecture · Data model ·
Delivery roadmap

> This document is the product-strategy source. The normative implementation set
> is [`00`–`12`](#normative-documents). Where this document and the numbered
> documents disagree on implementation detail, the numbered documents govern.

## Normative documents

| #   | Document                                                 | Governs                                           |
| --- | -------------------------------------------------------- | ------------------------------------------------- |
| 00  | [`00-overview.md`](00-overview.md)                       | Product vision and scope                          |
| 01  | [`01-requirements.md`](01-requirements.md)               | Functional/non-functional requirements            |
| 02  | [`02-features.md`](02-features.md)                       | User-visible behaviour                            |
| 03  | [`03-user-stories.md`](03-user-stories.md)               | User goals and acceptance scenarios               |
| 04  | [`04-architecture.md`](04-architecture.md)               | Package boundaries, data platform, site structure |
| 05  | [`05-data-model.md`](05-data-model.md)                   | Sportsbook JSON, SQLite schema and data pipelines |
| 06  | [`06-api-specification.md`](06-api-specification.md)     | Package scripts, site routes                      |
| 07  | [`07-ui-ux-design.md`](07-ui-ux-design.md)               | Site UX: sportsbook, archive and safety notices   |
| 08  | [`08-tech-stack.md`](08-tech-stack.md)                   | Allowed technologies and dependency policy        |
| 09  | [`09-testing-strategy.md`](09-testing-strategy.md)       | Test layers, fixtures, acceptance criteria        |
| 10  | [`10-implementation-plan.md`](10-implementation-plan.md) | Phased delivery plan                              |
| 11  | [`11-deployment.md`](11-deployment.md)                   | CI, releases, GitHub Pages                        |
| 12  | [`12-operations.md`](12-operations.md)                   | Operations: refresh, debugging, rollback          |

---

## 1. Product vision

An open-source, educational sportsbook interface for football data. open.bets
reproduces the information architecture and interaction patterns of a
bookmaker coupon — prices, markets, match detail and accumulator maths — while
making clear that it is unaffiliated with bet365 and never accepts real-money
wagers.

The repository also preserves the historical football data platform and
analysis archive inherited from the original Soccers project.

## 2. Target users

| Persona           | Primary need                             | Desired outcome                 |
| ----------------- | ---------------------------------------- | ------------------------------- |
| Football data fan | Browse results, odds and team form       | `/` sportsbook                  |
| Market analyst    | Understand prices and bookmaker margin   | odds movement + overround       |
| Software learner  | Study an open sportsbook-style interface | readable components and tests   |
| Researcher        | Query the historical match database      | `packages/data` (Python/SQLite) |

## 3. Scope and priorities

- **P0** — Premier League data ingestion, sportsbook coupon, match details,
  league table, market summaries, demo bet slip, safety/provenance notices.
- **P1** — Additional competitions/seasons, more markets, richer charts.
- **Archive** — `/blog`, `/touraments`, `/fantasy` and the SQLite data platform.

## 4. Functional requirements

See [`01-requirements.md`](01-requirements.md).

## 5. User journeys

### Journey A — Explore the odds coupon

1. `/` → choose a market → inspect historical decimal prices → expand a match
   for xG, shots, corners and opening/closing movement.

### Journey B — Build a paper accumulator

1. Select outcomes → enter a demo stake → inspect combined odds and potential
   return → receive explicit confirmation that no wager was placed.

### Journey C — Explore the archive

1. `/touraments/` → pick competition + year → squads, groups/standings,
   interactive knockout bracket; or `/blog/<slug>` → archived reproducible
   analysis.

## 6. Application surface

| Surface            | Purpose                                                              |
| ------------------ | -------------------------------------------------------------------- |
| `packages/landing` | Static sportsbook plus archived blog, tournaments and fantasy routes |
| `packages/data`    | Python/uv ingester, 34-season SQLite output, raw row preservation    |
| `assets/`          | open.bets branding/images                                            |

## 7. Technical architecture

See [`04-architecture.md`](04-architecture.md).

## 8. Current implementation status

The open.bets sportsbook is implemented with generated Premier League data
from football-data.co.uk. The Python/uv pipeline builds a 34-season SQLite
database; tournament browsers, fantasy builder and analysis blog remain
available as archive/experimental surfaces.

## 9. Non-functional requirements

See [`01-requirements.md`](01-requirements.md).

## 10. Design and UX

See [`07-ui-ux-design.md`](07-ui-ux-design.md).

## 11. Testing strategy

See [`09-testing-strategy.md`](09-testing-strategy.md).

## 12. Deployment

See [`11-deployment.md`](11-deployment.md) and [`12-operations.md`](12-operations.md).

## 13. Contributing

See [`CONTRIBUTING.md`](../CONTRIBUTING.md) and [`AGENTS.md`](../AGENTS.md).

## 14. License

See [LICENSE](../LICENSE) (MIT).
