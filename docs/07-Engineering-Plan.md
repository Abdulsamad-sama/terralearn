# TerraLearn V1 — Engineering Plan

## Build order
1. Foundation
2. Database/auth
3. CMS shell/RBAC
4. Content workflow
5. BlockNote articles
6. Mux video pipeline
7. R2 media
8. Public website
9. Structured pages
10. Newsletter/contact
11. SEO/accessibility/analytics
12. Testing/security/performance
13. Staging
14. Production

## Phase 0 — Foundation
**Goal:** reliable repository and environments.
Tasks: Next.js, strict TS config, Tailwind, design tokens in `globals.css`, shared UI primitives (`Button`, `Card`, `Badge`, `Container`, `Section`, `Prose`), `cn()` helper, lint/format (typescript-eslint rules, Tailwind Prettier plugin), typed env validation (`src/env.ts`), shared `ActionResult<T>` type, Prisma, PostgreSQL, route structure, Vercel, staging.
Acceptance: local/preview/staging work; secrets separated; `typecheck` and lint pass in CI; a sample page renders using only tokens and shared primitives.

## Phase 1 — DB/Auth
**Goal:** secure CMS identity.
Tasks: schema, migrations, auth integration, UserRole, TeamMember, content/topic/page/program/media/mux/subscriber/inquiry/audit models, route guards.
Acceptance: ADMIN/EDITOR auth and server-side authorization.

## Phase 2 — CMS shell
**Goal:** usable admin product.
Tasks: layout; grouped sidebar rendered from the typed admin nav config (role-filtered, mobile drawer); role-filtered dashboard; Users, Audit Logs, Settings and CMS Guide pages; lists, filters, statuses, feedback/loading/error states.
Acceptance: editorial work can be navigated without dead ends; EDITOR sees only permitted items and direct URLs to ADMIN pages are rejected server-side.

## Phase 3 — Content
**Goal:** publish articles.
Tasks: CRUD, BlockNote, topics, authors, age, formats, SEO, preview, workflow, audit.
Acceptance: editor publishes article without code.

## Phase 4 — Mux
**Goal:** production video publishing.
Tasks: direct upload, MuxVideo, processing UI, webhook verification/idempotency, playback, captions/transcript.
Acceptance: browser uploads directly to Mux and ready video plays.

## Phase 5 — R2
**Goal:** non-video media.
Tasks: bucket, constrained upload, Media CRUD/picker, alt text, reuse.
Acceptance: image/document can be uploaded and reused.

## Phase 6 — Public
**Goal:** full V1 visitor experience.
Tasks: Home, Explore, detail, About, Impact, Schools & Partners, Get Involved, Contact, Courses, navigation/footer, related content.
Acceptance: published CMS data drives public site.

## Phase 7 — Pages
**Goal:** non-developer landing-page editing.
Tasks: Page schema, approved section catalog, editor, preview, publish, revalidation.
Acceptance: staff can change homepage copy/media without code while design remains controlled.

## Phase 8 — Communication
Newsletter and contact flows, rate limiting, Resend, subscriber/inquiry CMS.

## Phase 9 — Quality
SEO, sitemap/robots, OG metadata, accessibility, PostHog events, performance, security, testing, monitoring.

## Definition of Done
Acceptance criteria met; typecheck/build passes; validation and auth exist; loading/error/empty states handled; accessibility/responsive behavior considered; appropriate tests added; no `any`/ad-hoc casts and no one-off styles (tokens and shared primitives only); no V1 scope boundary crossed; docs updated when architecture changes.

## DO
Keep V1 content-focused; use Mux for video; R2 for non-video; structured pages; BlockNote; server RBAC; validation; audit logs; narrow revalidation; developer-independent publishing.

## DON'T
Do not build LMS/school/student/payment features; do not store videos in R2; do not expose secrets; do not create arbitrary page builder; do not create separate article/video publishing systems; do not add speculative models; do not make every component client-side; do not use `any` or `@ts-ignore`; do not hard-code colors, sizes or arbitrary Tailwind values; do not duplicate a type or a style that already exists.
