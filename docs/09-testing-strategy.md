# 09 — Testing Strategy

- **Workspace gates** — `pnpm typecheck`, `pnpm lint` (prettier check), `pnpm
test`, `pnpm build` via Turborepo.
- **Sportsbook units** — betting maths, table derivation, market overround,
  combined odds and potential returns in `src/lib/__tests__/betting.test.ts`.
- **Sportsbook interaction** — coupon expansion, accumulator construction and
  slip clearing in `src/components/sportsbook/__tests__/Sportsbook.test.tsx`.
- **Data integrity** — generated Premier League JSON shape, team counts and
  market coverage in `src/data/__tests__/premier-league-data.test.ts`.
- **Platform** — importer/export script typechecks; contract emit verification.
- **Acceptance:** all turbo tasks green; `/`, `/touraments`, `/fantasy` and
  `/blog` render in the static export.
