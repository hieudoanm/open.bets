# 11 — Deployment

- **Site:** `packages/landing` static export → GitHub Pages at `/open.bets`
  once the GitHub repository is renamed.
- **Data:** generated Premier League JSON is committed with the site. The full
  `packages/data/out/premier-league.sqlite` database is a reproducible local
  artifact and is gitignored.
- **CI:** `.github/workflows` runs install → typecheck → lint → test → build;
  Pages deploy on `master`.
