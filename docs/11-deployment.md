# 11 — Deployment

- **Site:** `packages/landing` static export → GitHub Pages at `/open.bets`
  once the GitHub repository is renamed.
- **Data:** generated Premier League JSON is committed with the site; `dev.db`
  and generated exports support the archived data platform.
- **CI:** `.github/workflows` runs install → typecheck → lint → test → build;
  Pages deploy on `master`.
