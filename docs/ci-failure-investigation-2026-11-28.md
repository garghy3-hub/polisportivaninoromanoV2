# CI investigation checkpoint — 2026-11-28

## Run 1389
- Commit: 7cc2ceda6b264345cc8d0a862cbd5d0440200329
- Workflow: V2 build check
- Install dependencies: succeeded (`npm install`)
- Unit tests: failed during Vitest startup; no tests executed
- Build/type-check: skipped because the preceding step failed

Startup exception:
`TypeError: defineCacheKeyGenerator is not a function`
Stack indicates failure while configuring Vitest through TanStack Start's start-router-plugin.

## Initial diagnosis (not confirmed)
Potential dependency-resolution incompatibility among TanStack Start/Router and the Vite/Vitest ecosystem. package.json uses caret ranges for TanStack dependencies and CI runs `npm install`. A reproducible dependency lockfile is not currently present in the PR changed-file inventory.

## Next steps
1. Inspect resolved dependency tree and identify package/version supplying the incompatible API.
2. Align compatible TanStack/Vite/Vitest package versions.
3. Generate and commit a lockfile; switch CI to `npm ci`.
4. Re-run unit tests, build and type-check; confirm all checks.
5. Review npm audit findings from CI (reported 3 vulnerabilities: 1 moderate, 2 critical) with package-level details before making changes.

No database migration applied. No merge or deploy. PR remains draft.
