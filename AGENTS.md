# TerraLearn — AGENTS.md

## Purpose & Scope Guardrail
### Scope
TerraLearn is two products in one repo.
- apps/web (V1): content platform + CMS on Payload. The V1 guardrail applies to apps/web only: no student or school accounts, enrollment, lessons, progress or learning payments there. Payload + Postgres is its sole database and auth platform; legacy Prisma in apps/web is being removed.
- apps/learn + packages/db, auth, lms (LMS): school, NGO, teacher, learner and parent accounts, courses, lesson progress and reporting. Uses Better Auth and Prisma on the `lms` Postgres schema only. LMS code never touches Payload tables, and apps/web never reads LMS tables. LMS roles and permissions (packages/auth/src/permissions.ts) are separate from CMS roles.
- Payments, certificates and simulation-style courses stay out of scope until stated.

### V1 Scope Guardrail
TerraLearn V1 is a **content platform + CMS**, not an LMS.

**Explicitly OUT OF SCOPE for V1**:
- Student accounts, student dashboards, and public registration
- School accounts, school dashboards, and school management
- Course enrollment, lessons, lesson progress, certificates, access codes
- Learning payments and Paystack integration (deferred)
- Arbitrary page builders
- Automatic social ingestion and automatic Google Drive ingestion
- Recommendation engines
- Better Auth or Prisma runtime engines (Payload CMS + Postgres is the sole database & auth platform)
- Mux Live (unless an actual V1 event requires it)

---

## 1. Core Engineering Principles

1. **One job per function**; around 40 lines is a guide, not a limit Functions that save must not notify; functions that log in must not send mail or write audit trails inline.
2. **Prefer simple, maintainable solutions**: Reuse existing patterns before introducing new ones.
3. **Keep presentation separate from data & business logic**: Keep business logic out of components.
4. **Validate untrusted data at system boundaries**: Authoritative validation is server-side via Zod schemas.
5. **No silent failure**: Never catch errors and return `null`/empty arrays without distinction. Missing documents return `null`; query or database failures MUST throw `ContentUnavailableError`.
6. **Treat accessibility, security, SEO, and performance as requirements**: Semantic HTML, visible focus states, alt text, and mobile-first responsiveness.
7. **No new dependencies without justification**: Use existing libraries and platform capabilities.
8. **Make changes small, focused, and reversible**: Never mix unrelated refactors into a task.
9. **Never silently change product requirements**.

---

## 2. Technology Standards

The approved V1 stack:

- **Next.js 16** (App Router, Server Components preferred)
- **TypeScript 5** (`strict: true`, `noUncheckedIndexedAccess`, no `any`, no unvalidated `as` assertions)
- **Tailwind CSS v4** (design tokens in `@theme` / `app/globals.css` only; no arbitrary values)
- **Payload CMS 3.90+** with PostgreSQL adapter (`@payloadcms/db-postgres` connected to Neon)
- **pnpm** (Package manager)
- **Resend** (Transactional emails via `@payloadcms/email-resend` and `lib/email/`)
- **Mux & YouTube** (Video delivery and playback)
- **Cloudflare R2** (Media asset storage)
- **PostHog** (Privacy-conscious analytics)
- **Zod** (Schema validation)

---

## 3. Architecture & Layers

Code is organized strictly into five layers (see `docs/ARCHITECTURE.md`):

1. **`app/` (Next.js App Router)**:
   - `app/(public)/`: Public website routes (`/`, `/explore`, `/explore/[slug]`, `/about`, `/impact`, `/partners`, `/faqs`, `/pricing`, `/get-involved`, `/contact`, `/book-a-demo`, `/partner-with-us`, `/courses`, `/privacy`, `/terms`).
   - `app/(admin)/admin/`: Payload CMS administration portal.
   - `app/api/`: API handlers (Google OAuth callback `/api/auth/google/callback`, preview `/api/preview`, webhooks).
   - Error boundaries: `app/(public)/error.tsx` and `app/global-error.tsx`. Pages allow `ContentUnavailableError` to bubble to the boundary.
2. **`components/` (UI & Presentation)**:
   - `components/ui/`: Reusable primitives (`button`, `input`, `badge`, `card`, `dialog`, `container`, `section`).
   - `components/Header.tsx`, `components/Footer.tsx`: Public shell driven by the `navigation` global.
   - `components/admin/`: Custom Payload CMS admin UI extensions (guide button, actions).
   - Styling: Use `@/lib/cn` exclusively (the `cn` npm package is removed).
3. **`features/` (Domain Workflows)**:
   - Self-contained feature slices such as `features/conversion`:
     - `schemas.ts`: Zod schemas for input validation.
     - `service.ts`: Data access, deduplication, and database operations.
     - `actions.ts`: Server Actions parsing input, enforcing rate limits, invoking services, and returning `ActionResult<T>`.
4. **`cms/` & `components/payload/` (CMS Platform)**:
   - Collections: `pages`, `videos`, `categories` (a subject; `series.layout` "goals" is the Topics layout, first made for the SDG Series), `sdg-goals` (labelled Topics: each belongs to a subject, edited from Categories → the subject → Topics, hidden from the admin menu; videos, activities, quizzes, more information, related; /categories/<subject>/<topic>; the SDG Series uses the 17 goals with the UN colours), `programs`, `media`, `users`, `roles`, `audit-logs`, `audience` (`subscribers`, `inquiries`, `waitlist`), `faq`, `testimonials`, `logos`.
   - Globals: `homePage` (the homepage), `aboutPage`, `schoolsPage` (Schools & Organisations, /partners), `faqsPage` (/faqs), `pricingPage` (/pricing), `libraryPage` (Learning Library words, /explore and /categories/<slug>; subjects are `categories`), `demoPage` (/book-a-demo), `partnerPage` (/partner-with-us), `siteSettings`, `navigation`, `footer`; `home` (old CMS-sections homepage) is hidden and kept.
   - Blocks: `page-sections.ts` catalog.
   - Access control: `components/payload/access/` with granular permissions (`can`, `publishGate`, `isSystemAdminRequest`).
5. **`lib/` (Infrastructure & Cross-Cutting Utilities)**:
   - `lib/repositories/`: Data access layer for public pages (`payload-page.repository.ts`, `content.repository.ts`, `navigation.repository.ts`, etc.) wrapped with `withCache`.
   - `lib/cms/revalidate.ts`: Central tag-based cache invalidation (`CACHE_TAGS`, `revalidateResource`).
   - `lib/errors.ts`: `ContentUnavailableError`.
   - `lib/email/`: Transactional email senders, templates, and Payload email adapter.
   - `lib/rate-limit.ts`: `RateLimiter` interface and client IP extractor.
   - `lib/env.ts`: Validated environment variables.

---

## 4. Roles & Permissions

- **System Roles (`Admin`, `Editor`)**: Defined in code and reconciled automatically on boot in `seed-system-roles.ts`.
  - System roles are immutable and read-only in the CMS admin panel.
  - Custom roles remain fully editable by Admins.
- **Publishing Rights**:
  - `EDITOR_CAN_PUBLISH = true` for content resources (`videos`, `categories`, `pages`, `faq`, `testimonials`, `logos`, `announcements`, `events`, `campaigns`, `courses`, `home`).
  - Editors cannot publish or modify system administration resources: `users`, `roles`, `siteSettings`, `navigation`.
- **User Read Constraints**:
  - Admins can read all user records.
  - Signed-in non-admin users (e.g. Editors) can only read their own user record (`{ id: { equals: req.user.id } }`).
  - Unauthenticated requests cannot read user records.
  - The last active Admin cannot be disabled, demoted, or deleted.

---

## 5. How Content Is Published

1. **Draft vs Published**:
   - Content resources support draft versioning (`_status: "draft" | "published"`).
   - Editors or Admins edit sections and metadata, save drafts, and click **Publish**.
2. **Publish Gate Validation**:
   - Publishing enforces validation rules (e.g., Home requires a renderable heading, articles require titles/excerpts).
3. **Automatic Cache Revalidation**:
   - When content is published or deleted, Payload `afterChange`/`afterDelete` hooks trigger `revalidateResource(resourceSlug, docSlug)`.
   - `lib/cms/revalidate.ts` calls Next.js `revalidateTag(tag, "max")` for the resource and its dependencies.
   - The Next.js Data Cache is immediately invalidated so public visitors see changes instantly without waiting for time-based TTL expiration.

---

## 6. Authentication

- **CMS Staff Login**: Available at `/login` (linked discreetly in the footer). There are no public user registration links.
- **Email & Password**: Handled directly by Payload's auth system on the `users` collection.
- **Google OAuth**:
  - Initiated via `/api/auth/google`.
  - Callback processed by `/api/auth/google/callback` using small modular functions in `components/payload/collections/google-auth.ts`:
    1. `verifyOAuthState`: Validates CSRF state cookie.
    2. `exchangeCodeForProfile`: Exchanges authorization code and ensures `email_verified === true`.
    3. `findProvisionedUser`: Enforces that the user is pre-provisioned, active (not disabled), and has an assigned role (no auto-creation).
    4. `completeLogin`: Transitions `invited` users to `active` and writes an audit log entry.
    5. `startPayloadSession`: Creates a session entry in `users.sessions`, signs a JWT containing the session ID (`sid`), and issues the `payload-token` cookie.

---

## 7. Developer & Verification Commands

All workflow commands run through `pnpm`:

```bash
# Typecheck TypeScript across the entire project
pnpm typecheck

# Run unit and integration tests with Vitest
pnpm test

# Run tests with real Payload database integration
PAYLOAD_INTEGRATION_TESTS=true pnpm test

# Run production build (Next.js Turbopack + static generation)
pnpm build

# Verify that essential CMS content is present and published
pnpm verify:content

# Seed missing required CMS pages (safe: creates only, never overwrites)
pnpm seed:pages

# Run development server
pnpm dev
```

---

## 8. Definition of Done

A task is complete only when:
- Requirements are fully implemented.
- `pnpm typecheck && pnpm test && pnpm build` all pass with zero errors.
- ne job per function; around 40 lines is a guide, not a limit.
- Server-side validation handles untrusted inputs via Zod.
- Error handling distinguishes "not found" (`null`) from "database failure" (`ContentUnavailableError`).
- CMS-fixable items (missing copy, content) are logged to `docs/blockers.md` rather than halting progress or adding hard-coded fallbacks.
- Documentation is kept accurate and updated.

---

## 9. Database Changes & Migrations

All database schema modifications and data migrations must adhere to the safe production workflow documented in [`docs/database-changes.md`](file:///home/tomio/Documents/repo/Terralearn/terralearn/docs/database-changes.md).

Key rules:
- Only migrations change shared databases; `push` remains `false`.
- Generate migrations locally with `pnpm payload migrate:create` and always commit both `.ts` and `.json` files.
- Rehearse migrations on a throwaway Neon branch of production before running against production.
- Always create a backup Neon branch before applying migrations.
- Production migrations run during `vercel-build` before new code serves live traffic.
- Follow the expand-then-contract pattern: add before remove.
- Include data backfills inside migrations (e.g., creating version rows when enabling drafts).
- PostgreSQL cannot use a newly added enum value in the same transaction that added it.
- Run `pnpm migrate:check` to detect unapplied migrations or dev-mode markers (`batch = -1`).
- LMS migrations go through Prisma in packages/db and follow the same rules: rehearse on a throwaway Neon branch of production, back up first, expand before contract.
