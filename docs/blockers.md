# Blockers

| What | Where | Who Fixes |
| --- | --- | --- |
| Baseline test failure: `getPublishedPageBySlug` swallows database error instead of propagating | `lib/repositories/payload-page.repository.test.ts` | Resolved in Phase 1 |
| Prisma generate remains in `build` and `postinstall` scripts | `package.json` | Live imports still exist in `lib/auth.ts`, `lib/prisma.ts`, `components/topic-filter.tsx`, and repository layers (`app/api/mux/webhook/route.ts` has been migrated to Payload). Must remain until all legacy Prisma dependencies are migrated to Payload/Postgres. |
- [lib/rate-limit.ts] In-memory rate limiter is per-process; production multi-instance deploys need a shared store (e.g. Upstash Redis). Replace InMemoryRateLimiter with a Redis-backed implementation before launch. — Engineering.
