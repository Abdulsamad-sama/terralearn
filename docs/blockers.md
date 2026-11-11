# Blockers

| What | Where | Who Fixes |
| --- | --- | --- |
| Baseline test failure: `getPublishedPageBySlug` swallows database error instead of propagating | `lib/repositories/payload-page.repository.test.ts` | Resolved in Phase 1 |
- [lib/rate-limit.ts] In-memory rate limiter is per-process; production multi-instance deploys need a shared store (e.g. Upstash Redis). Replace InMemoryRateLimiter with a Redis-backed implementation before launch. — Engineering.
