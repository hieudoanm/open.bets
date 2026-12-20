# 02 — Features

| Feature           | Route                               | Description                                 |
| ----------------- | ----------------------------------- | ------------------------------------------- |
| Sportsbook        | `/`                                 | Historical odds coupon, table and demo slip |
| Match details     | `/`                                 | xG, shots, corners and odds movement        |
| Market analysis   | `/`                                 | Outcome split, goals and 1X2 overround      |
| Tournaments       | `/touraments/`                      | Archived competitions, squads and standings |
| Knockout brackets | `/touraments/[t]/[y]`, `/knock-out` | Archived interactive brackets               |
| Fantasy           | `/fantasy/`                         | Archived squad builder + match tracking     |
| Blog              | `/blog/`                            | Archived data-analysis posts                |
| Series            | `/blog/series/`                     | Archived grouped post series                |
| Data platform     | `packages/data`                     | Prisma 8 + SQLite + importers/exports       |
| Schema docs       | `packages/data`                     | DBML → SVG/PNG diagrams                     |
