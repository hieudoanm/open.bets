# AGENTS.md

- Technical reference for working in the open.bets repository.
- The [README](./README.md) explains what the project is; this file explains how
  to change it.
- Package-level guidance lives in
  [`packages/data/AGENTS.md`](./packages/data/AGENTS.md).

## Stack

| Area       | Choice                                                   |
| ---------- | -------------------------------------------------------- |
| Runtime    | Node 26.15.1 (`.nvmrc`), pnpm 12.30.1                    |
| Data       | Python 3.12+, uv, SQLite via the Python standard library |
| Monorepo   | pnpm workspaces + Turborepo                              |
| Scripts    | TypeScript run natively by Node in the landing package   |
| Formatting | Prettier for web files, Ruff for Python                  |
| Git hooks  | Husky + lint-staged + commitlint                         |

## Commands

Run from the repository root unless noted.

```bash
pnpm install          # install workspace dependencies
pnpm typecheck        # turbo run typecheck
pnpm lint             # turbo run lint
pnpm test             # turbo run test
pnpm build            # turbo run build
pnpm format           # turbo run format (writes)

# packages/data specifics (see packages/data/AGENTS.md)
pnpm --filter @open.bets/data ingest
pnpm --filter @open.bets/data inspect
pnpm --filter @open.bets/data test

# packages/landing data snapshot
pnpm --filter @open.bets/landing data:premier-league
```

## Structure

| Path                | Contents                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------ |
| `packages/data`     | Python + uv Premier League ingester and generated SQLite output                            |
| `packages/landing`  | Next.js static sportsbook at `/`, plus archived blog, `/touraments`, and `/fantasy` routes |
| `assets/`           | Static assets (images, branding)                                                           |
| `.github/workflows` | CI (install → typecheck → lint → test → build)                                             |

## Conventions

- **pnpm workspace + Turborepo monorepo.** Packages live in `packages/*`;
  `packages/data` is Python/uv while `packages/landing` is TypeScript/Next.js.
- **`pnpm typecheck`, `pnpm lint`, and `pnpm test` must pass before a change is
  done.**
- **Keep diffs minimal.** Do not reformat files you did not change.
- Scripts in `packages/landing/scripts/` are TypeScript (`.ts`) executed
  directly by Node — never add a transpile step.
- Python package commands run through uv. Do not add Node dependencies to
  `packages/data`.
- Generated artefacts (`premier-league.json` and
  `packages/data/out/premier-league.sqlite`) are produced by scripts; edit
  sources, not outputs.
- Commit messages follow conventional commits (enforced by commitlint).

## Validation

- [ ] Change is scoped; no unrelated formatting churn
- [ ] Types are explicit; no `any` introduced
- [ ] `pnpm typecheck`, `pnpm lint`, and `pnpm test` pass
- [ ] `pnpm build` succeeds when scripts or data shapes change
- [ ] Docs updated when commands, structure, or data change
