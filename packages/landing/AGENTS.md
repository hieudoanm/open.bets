# AGENTS.md — packages/landing

Next.js static export deployed to GitHub Pages. `/` is the open.bets sportsbook;
the blog, `/touraments`, and `/fantasy` are archived/experimental routes.

## Commands

```bash
pnpm dev
pnpm typecheck
pnpm lint
pnpm test
pnpm build   # static export -> out/
pnpm data:premier-league    # refresh current-season Premier League JSON
pnpm data:corner-analytics  # regenerate corner analytics JSON and blog posts
```

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may
all differ from your training data. Read the relevant guide in
`node_modules/next/dist/docs/` (resolved from this file's directory; in
monorepos the `next` package may not be visible from the repo root) before
writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at
`node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a
diff only re-creates the uncommitted change; committing it with your work keeps
the tree clean.

<!-- END:nextjs-agent-rules -->
