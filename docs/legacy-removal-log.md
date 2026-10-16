# Legacy removal log

- 2026-10-15: parity waived by owner; all parity items were dropped from Phase 7: worktree baseline, screenshots, contact sheets, per-page classification, and related review work.
- 2026-10-15: Playwright remains installed but is unused for this phase; remove it from package.json later.
- 2026-10-15: If any route file in app/ cannot be safely commented out without breaking the build, use the underscore private-folder fallback pattern instead (for example app/(public)/_legacy/<slug>/page.tsx) while leaving the active code uncommented. No route files were moved under this fallback for this report.

## Fix later in CMS

- Privacy, Terms, and Contact remain live as legacy routes; retire after their CMS content is added and published.
- Privacy and Terms seed dates were intentionally not applied; the legacy routes compute the display date at render time.
- Contact remains legacy; it has no form or button. Its inline mailto email behavior is preserved by CMS mailto rendering for future content.

## Retired routes

- About — commit `1ede216`; archived at `app/(public)/_legacy/about/page.tsx` because a route module cannot be emptied without breaking Next.js build.
- Impact — commit `f4857f5`; archived at `app/(public)/_legacy/impact/page.tsx` because a route module cannot be emptied without breaking Next.js build.
- Missing/unpublished top-level CMS slugs are checked in Node Proxy before streaming so they return HTTP 404, not a soft 404.
