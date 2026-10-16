# TerraLearn V1 — Developer & AI Agent Rules

## Scope guardrail
V1 is a content platform + Payload CMS. Student/school accounts, dashboards, enrollment, lessons/progress, certificates, access codes, payments, LMS and Paystack are out of scope.

## Stack (post Phase 7 Payload migration)
- **Next.js** App Router, Server Components preferred
- **Payload CMS 3** — collections, globals, access policies, audit, auth
- **PostgreSQL** accessed exclusively via Payload local API (`getPayload({ config })`)
- **Better Auth** — REMOVED; Payload handles all CMS authentication
- **Prisma** — REMOVED from active code; kept only by Mux webhook route until Mux removal is confirmed
- **Cloudflare R2** — non-video media (images, covers, PDFs, docs)
- **Mux** — video hosting, encoding, streaming, analytics (kept for now)
- **Resend** — transactional email (newsletter, inquiries)
- **PostHog** — privacy-conscious analytics

## Rules

1. **Prefer Server Components.** Use `"use client"` only for browser interaction.
2. **Use Payload local API for all DB access.** `getPayload({ config })` from `payload` package. Never use Prisma for new code.
3. **Validate all external/user input with Zod.** Server actions and API endpoints return `ActionResult<T>`.
4. **Enforce authorization server-side on every route, action, and API handler.** Use `access` policies in Payload collections. Hiding UI is never sufficient.
5. **Mux = video; R2 = non-video files.** Never proxy video through Vercel.
6. **Resend = email; PostHog = analytics.**
7. **Never expose secrets or stack traces to clients.**
8. **Use Payload migrations** for schema changes.
9. **Audit important CMS mutations** using `writeAudit` from `@/components/payload/audit/write-audit`.
10. **Public header**: Explore, About, Impact, Schools & Partners, Courses, plus "Get involved" CTA to `/get-involved`. No sign-in or account links in the public UI. Staff log in at `/admin` via a discreet footer link.

## Authentication & Authorization (V1)
- **Payload handles ALL CMS auth.** Admin login is at `/admin/login` (Payload built-in).
- **Custom login page** at `/login` (old styled form): POSTs to Payload's `/api/users/login` REST endpoint. Google OAuth via `/api/auth/google` server-side flow.
- **Forgot/reset password** routes at `/forgot-password` and `/reset-password` redirect to `/admin/forgot-password` and `/admin/reset-password` (Payload built-in).
- **CMS roles**: `admin` and `editor` (Payload User roles, NOT Prisma UserRole enum). Check via `user.roles` array or Payload `access` functions.
- `TeamMember` is a public team profile, not a system role.
- No STUDENT or SCHOOL roles in V1. Public user registration is disabled.
- A user cannot remove or deactivate their own access.
- The last admin cannot be demoted or deactivated.

## Content & Video Library
- A **Video** is a Payload `videos` collection document. Categories replace the old Topics concept (renamed for clarity; public URLs use `/categories/[slug]`).
- Articles: `articles` collection (if implemented in future phases).
- A single video library — no separate systems.

## Repositories
Active Payload-backed repositories (use these):
- `lib/repositories/content.repository.ts` — public video reads (explore, video detail)
- `lib/repositories/payload-page.repository.ts` — CMS page reads
- `lib/repositories/payload-program.repository.ts` — programs / announcements
- `lib/repositories/payload-category.repository.ts` — categories

Dead legacy repositories (keep but do not import from active code):
- `lib/repositories/{page,program,team,topic,media}.repository.ts` — Prisma-backed, inactive

## Public IA & URLs
```
/                      ← home
/explore               ← video library
/explore/[slug]        ← video detail
/categories/[slug]     ← category filter (formerly /topics/[slug])
/explore/topics/[slug] ← redirects to /categories/[slug]
/about                 ← Payload page
/impact                ← Payload page
/partners              ← Payload page
/get-involved          ← Payload page
/courses               ← Payload page (coming soon waitlist)
/privacy               ← Payload page
/terms                 ← Payload page
/contact               ← Payload page
/login                 ← custom styled login (posts to Payload REST)
/forgot-password       ← redirects to /admin/forgot-password
/reset-password        ← redirects to /admin/reset-password
/admin                 ← Payload CMS (staff only, discreet footer link)
```

## Styling
- Tailwind CSS with tokens in `@theme` / `globals.css`.
- Semantic tokens only: `bg-surface`, `text-ink`, `border-line`, etc.
- No one-off arbitrary values, no hex codes inline.
- All global styles in `app/globals.css` only.
- Shared UI primitives in `src/components/ui/` (`Button`, `Card`, `Badge`, etc.).

## DO NOT
- Do not import from `@prisma/client` or `lib/prisma` in new code.
- Do not import from `lib/auth`, `lib/auth-client`, or `lib/auth-check` in new code.
- Do not build new features using the dead legacy admin components in `app/(admin)/_legacy/`.
- Do not add payment tables, webhooks, or Paystack integration (V1 deferred).
- Do not make every component a Client Component.
- Do not hard-code CMS-managed content.
- Do not add dependencies without justification.
- Do not put secrets in client code.

## Adding an Admin CMS Feature
1. Create/update the Payload collection or global in `components/payload/collections/` or `components/payload/globals/`.
2. Add access policies in `components/payload/access/`.
3. Register in `payload.config.ts`.
4. Add any custom UI components to `components/admin/` (Payload custom components, not legacy CMS).
5. Verify no new Prisma or Better Auth imports are introduced.
6. Run `pnpm typecheck && pnpm lint && pnpm test && pnpm build`.

## Definition of Done
A feature is complete only when:
- Requirements are implemented.
- TypeScript passes (`pnpm typecheck` — zero errors).
- Lint passes (`pnpm lint` — zero errors).
- Relevant tests pass.
- Loading/error/empty states are handled.
- Responsive behavior is verified.
- Accessibility requirements are addressed.
- Server-side validation exists for untrusted input.
- Authorization is correct for protected features.
- SEO is addressed for public pages.
- No secrets are exposed.
- No unnecessary dependency was added.
- The final diff contains only intended changes.
