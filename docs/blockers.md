# Blockers

| What | Where | Who Fixes |
| --- | --- | --- |
| Baseline test failure: `getPublishedPageBySlug` swallows database error instead of propagating | `lib/repositories/payload-page.repository.test.ts` | Resolved in Phase 1 |
| Prisma generate remains in `build` and `postinstall` scripts | `package.json` | Live imports still exist in `lib/auth.ts`, `lib/prisma.ts`, `components/topic-filter.tsx`, and repository layers (`app/api/mux/webhook/route.ts` has been migrated to Payload). Must remain until all legacy Prisma dependencies are migrated to Payload/Postgres. |
- [lib/rate-limit.ts] In-memory rate limiter is per-process; production multi-instance deploys need a shared store (e.g. Upstash Redis). Replace InMemoryRateLimiter with a Redis-backed implementation before launch. — Engineering.

## Figma homepage design (Dec 2026, branch `claude/figma-homepage`)

| What | Where | Who Fixes |
| --- | --- | --- |
| Four homepage illustrations still to be exported from Figma (labelled placeholders show until then) | `apps/web/public/pages/home/README.md`, then `src` in `components/pages/home/home-content.ts` | Design / content |
| Header menu should read Home, About Us, Book a Demo, Schools & Partners, FAQs, with a "Get started" button, to match Figma | /admin → Navigation | Content |
| Footer should have the tagline "Strengthening education with real-world application", columns "Explore" and "Get in touch", legal links "Privacy Policy" and "Terms of Use", and copyright "© {year} TerraLearn. All rights reserved." | /admin → Footer | Content |
| Footer "Follow" column needs Instagram, LinkedIn, Facebook and TikTok links | /admin → Site Settings → social links | Content |
| Homepage FAQs need publishing, tagged "General" (the section is hidden while none are published). Figma shows six questions; only the first answer is in the design | /admin → FAQs | Content |
| Homepage words (hero, What we offer, closing section) are in code, not yet editable in /admin. Making them editable needs a new CMS global and a database migration | `components/pages/home/home-content.ts` | Engineering |
| /admin → Home sections no longer drive the homepage; the earlier homepage is kept as a backup | `app/(public)/_backup/` | Engineering — decide whether to retire or reuse the Home global |
