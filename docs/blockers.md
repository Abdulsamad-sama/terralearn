# Blockers

| What | Where | Who Fixes |
| --- | --- | --- |
| Baseline test failure: `getPublishedPageBySlug` swallows database error instead of propagating | `lib/repositories/payload-page.repository.test.ts` | Resolved in Phase 1 |
| Prisma generate remains in `build` and `postinstall` scripts | `package.json` | Live imports still exist in `lib/auth.ts`, `lib/prisma.ts`, `components/topic-filter.tsx`, and repository layers (`app/api/mux/webhook/route.ts` has been migrated to Payload). Must remain until all legacy Prisma dependencies are migrated to Payload/Postgres. |
- [lib/rate-limit.ts] In-memory rate limiter is per-process; production multi-instance deploys need a shared store (e.g. Upstash Redis). Replace InMemoryRateLimiter with a Redis-backed implementation before launch. — Engineering.

## Figma homepage design (Dec 2026, branch `claude/figma-homepage`)

| What | Where | Who Fixes |
| --- | --- | --- |
| Header menu should read Home, About Us, Book a Demo, Schools & Partners, FAQs, with a "Get started" button, to match Figma | /admin → Navigation | Content |
| Footer should have the tagline "Strengthening education with real-world application", columns "Explore" and "Get in touch", legal links "Privacy Policy" and "Terms of Use", and copyright "© {year} TerraLearn. All rights reserved." | /admin → Footer | Content |
| Footer "Follow" column needs Instagram, LinkedIn, Facebook and TikTok links | /admin → Site Settings → social links | Content |
| Homepage FAQs need publishing, tagged "General" (the section is hidden while none are published). Figma shows six questions; only the first answer is in the design | /admin → FAQs | Content |
| Homepage words (hero, What we offer, closing section) are in code, not yet editable in /admin. Making them editable needs a new CMS global and a database migration | `components/pages/home/home-content.ts` | Engineering |
| /admin → Home sections no longer drive the homepage; the earlier homepage is kept as a backup | `app/(public)/_backup/` | Engineering — decide whether to retire or reuse the Home global |

## Sign-up and log-in (Dec 2026, branch `claude/signup-login`, app `apps/learn`)

| What | Where | Who Fixes |
| --- | --- | --- |
| The learning app (apps/learn) is not deployed yet. It needs its own Vercel project and address (for example learn.terralearn.org), `DATABASE_URL`, `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL`, then `pnpm db:migrate:deploy` for the new `lms_signup_details` migration (rehearse on a Neon branch first) | Vercel, Neon | Engineering |
| Once it is online: header button text "Log in / Sign up", linking to `https://<learning app address>/log-in` | /admin → Navigation → Cta | Content |
| Once it is online: website buttons can preselect the account type: Start Learning → `/sign-up?type=parent`, Bring TerraLearn to Your School → `/sign-up?type=school`, Bring TerraLearn to Your Organisation → `/sign-up?type=org` (on the learning app's address) | /admin → Home Page, Schools & Organisations | Content |
| Emails are not sent yet: password-reset links are only written to the server log, and teacher invites are shown as links to copy. Needs a mail provider (Resend) wired into `packages/auth/src/auth.ts` | `packages/auth/src/auth.ts` | Engineering |
| Google sign-in shows only when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set for the learning app | Vercel env | Engineering |
| Dashboards show "Lessons are on their way" until courses and lessons exist in the learning app | `apps/learn/components/dashboard` | Engineering |
| Sign-up and dashboard wording is in code (the learning app cannot read Payload, by design). Making it editable in /admin needs a decision on how the learning app reads website content | `apps/learn`, `packages/lms/src/signup-options.ts` | Product |

## Pricing page (Dec 2026, branch `claude/pricing-page`)

| What | Where | Who Fixes |
| --- | --- | --- |
| The box's blue button says "Start exploring" and opens the Learning Library, because sign-up isn't online yet. Once the learning app is live, change it to "Create a free account" linking to its `/sign-up` page | /admin → Pricing page → 2. What you get | Content |
| People who leave their email on /pricing get the general waitlist email, which says "we'll let you know when enrollment opens". A pricing-specific email (mentioning the 25% reward) needs a new template in `lib/email/templates.ts` chosen by the entry's source | `lib/email/templates.ts`, `components/payload/collections/audience.ts` | Engineering |
| Pricing emails are in /admin → Waitlist with "Signed up on: pricing". Nothing sends them the "costs are coming" note or the 25% code automatically; that's a manual send when the time comes | /admin → Waitlist | Content |
| The FAQ answer "Sign Up" still links to /get-involved, which has no page yet | /admin → FAQs page → 5. Getting Started | Content |

## Learning Library (Dec 2026, branch `claude/learning-library`)

| What | Where | Who Fixes |
| --- | --- | --- |
| The SDG Stories box uses the newest episode's picture. To choose another, upload one as the subject's Picture | /admin → Categories → SDG Stories → Picture | Content |
| Episodes have no Classes yet, so the Class filter goes by each subject's Classes (SDG Stories: Primary 1 – JSS 3). Set Classes on an episode to make the filter more precise | /admin → Videos → Classes | Content |
| Episodes are shown newest first while their sort numbers are all 0. To show Episode 1 first, give the episodes sort numbers (lower comes first) | /admin → Videos → Sort order | Content |
| The short "intro" video is in SDG Stories and shows as an episode. Move it out (remove its Subject) or unpublish it if it isn't an episode | /admin → Videos → intro | Content |
| The old "test" category is kept off the library page. Delete it if it isn't needed | /admin → Categories → test | Content |

## CMS admin mobile drawer scroll (Dec 2026, `apps/web`)

| What | Where | Who Fixes |
| --- | --- | --- |
| Upstream Payload bug (`payloadcms/payload#14866`, open): `@faceless-ui/modal@3.0.0` passes the outer `<dialog class="drawer">` (`overflow: hidden`) to `body-scroll-lock@4.0.0-beta.0` instead of `.drawer__content-children`, blocking single-finger touch scroll on iOS. Remove `apps/web/components/admin/ios-drawer-scroll-fix.tsx` and the mobile `.drawer` `100dvh` rule in `apps/web/app/(payload)/custom.scss` once upgraded past a fixed Payload release. | `apps/web/components/admin/ios-drawer-scroll-fix.tsx`, `apps/web/app/(payload)/custom.scss` | Upstream Payload |
