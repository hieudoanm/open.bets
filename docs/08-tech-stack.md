# 08 — Tech Stack

| Layer      | Technology                                         |
| ---------- | -------------------------------------------------- |
| Runtime    | Node 26.15.1, pnpm 12.30.1                         |
| Monorepo   | pnpm workspaces + Turborepo                        |
| Data       | Python 3.12+, uv, SQLite (standard library)        |
| Scripts    | TypeScript run natively by Node; Python through uv |
| Site       | Next.js 16 static export, React, Tailwind/DaisyUI  |
| Formatting | Prettier for web files, Ruff for Python            |
| CI         | GitHub Actions: install→typecheck→lint→test→build  |
| Hooks      | Husky + lint-staged + commitlint                   |
