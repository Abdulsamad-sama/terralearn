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

## Sign-up and log-in (Dec 2026, branch `claude/signup-login`, app `apps/learn`)

| What | Where | Who Fixes |
| --- | --- | --- |
| Learning app deployed at [learn.terralearn.org](https://learn.terralearn.org). Deployment blocker resolved. Migration application status remains unverified in this repository. | Vercel, Neon | Resolved for deployment |
| Confirm header button text "Log in / Sign up" links to `https://learn.terralearn.org/log-in` | /admin → Navigation → Cta | Content |
| Confirm website buttons can preselect the account type: Start Learning → `/sign-up?type=parent`, Bring TerraLearn to Your School → `/sign-up?type=school`, Bring TerraLearn to Your Organisation → `/sign-up?type=org` (on the learning app's address) | /admin → Home Page, Schools & Organisations | Content |
| Emails are not sent yet: password-reset links are only written to the server log, and teacher invites are shown as links to copy. Needs a mail provider (Resend) wired into `packages/auth/src/auth.ts` | `packages/auth/src/auth.ts` | Engineering |
| Google sign-in shows only when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set for the learning app | Vercel env | Engineering |
| Dashboards show "Lessons are on their way" until courses and lessons exist in the learning app | `apps/learn/components/dashboard` | Engineering |
| Sign-up and dashboard wording is in code (the learning app cannot read Payload, by design). Making it editable in /admin needs a decision on how the learning app reads website content | `apps/learn`, `packages/lms/src/signup-options.ts` | Product |

## Pricing page (Dec 2026, branch `claude/pricing-page`)

| What | Where | Who Fixes |
| --- | --- | --- |
| The box's blue button says "Start exploring" and opens the Learning Library, because sign-up isn't online yet. Once the learning app is live, change it to "Create a free account" linking to its `/sign-up` page | /admin → Pricing page → 2. What you get | Content |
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

## Book a Demo and Partner with Us (Dec 2026)

| What | Where | Who Fixes |
| --- | --- | --- |
| Add TerraLearn's WhatsApp number. "Reach us on WhatsApp" stays hidden until then | /admin → Book a Demo page → 3. Buttons & thank you | Content |
| Messages are emailed to the `INQUIRY_EMAIL` address. Confirm it is set in production and is an inbox someone reads | Vercel env | Engineering |
| "Contact Us" and "General inquiries" still open the older /contact page, whose heading has a typo ("Cotact our team") | /admin → Pages → Contact | Content / Design |
| Migration `20261231_032744_enquiry_pages` and the learner home's `20261231_030313_learner_home` were made side by side, so neither `.json` snapshot includes the other's tables. When the second one is merged, keep both entries in `migrations/index.ts` in name order and both names in every shared list, run `payload generate:types`, then recreate the later migration's `.json` before making any new migration | `apps/web/migrations` | Engineering |

## CMS admin mobile drawer scroll (Dec 2026, `apps/web`)

| What | Where | Who Fixes |
| --- | --- | --- |
| Upstream Payload bug (`payloadcms/payload#14866`, open): `@faceless-ui/modal@3.0.0` passes the outer `<dialog class="drawer">` (`overflow: hidden`) to `body-scroll-lock@4.0.0-beta.0` instead of `.drawer__content-children`, blocking single-finger touch scroll on iOS. Remove `apps/web/components/admin/ios-drawer-scroll-fix.tsx` and the mobile `.drawer` `100dvh` rule in `apps/web/app/(payload)/custom.scss` once upgraded past a fixed Payload release. | `apps/web/components/admin/ios-drawer-scroll-fix.tsx`, `apps/web/app/(payload)/custom.scss` | Upstream Payload |

## Privacy and publication review

| What | Where | Who Fixes |
| --- | --- | --- |
| Confirm legal entity, privacy contact, lawful purposes, actual retention periods, recipients, transfers and rights procedures; update and publish the Privacy Policy in CMS after legal review | /admin → Pages → Privacy Policy | Legal / Privacy owner |
| Assess NDPA registration and DPO obligations and document the decision | Internal compliance records | Legal / Privacy owner |
| Review children's data collection and parental consent requirements before enabling youth forms or analytics; the notice alone does not establish parental consent | Public forms, analytics and separate LMS | Legal / Product |
| Confirm provider agreements, transfer arrangements, retention schedules and request-handling procedures | Internal compliance records | Privacy owner |
| Review terms and media permissions, including permissions for children pictured in content | /admin → Pages → Terms; internal rights records | Legal / Editorial |
| Verify published captions, transcripts, alt text and WCAG 2.2 AA with manual keyboard and assistive-technology testing | Public website and CMS content | Editorial / QA |

## Resolved engineering entries

- Homepage copy is editable through the `homePage` CMS global. The older sections global remains hidden as a backup.
- Pricing waitlist confirmations now mention the 25% offer and use a pricing-specific subject.
