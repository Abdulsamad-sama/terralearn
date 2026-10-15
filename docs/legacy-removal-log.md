# Legacy removal log

- 2026-10-15: parity waived by owner; all parity items were dropped from Phase 7: worktree baseline, screenshots, contact sheets, per-page classification, and related review work.
- 2026-10-15: Playwright remains installed but is unused for this phase; remove it from package.json later.
- 2026-10-15: If any route file in app/ cannot be safely commented out without breaking the build, use the underscore private-folder fallback pattern instead (for example app/(public)/_legacy/<slug>/page.tsx) while leaving the active code uncommented. No route files were moved under this fallback for this report.
