# TASK: Replace the custom admin with Payload CMS (self-hosted inside this Next.js app)

We are dropping the hand-built /admin and moving to Payload 3 (MIT, Postgres, R2 via the S3 adapter). The goal is speed: use Payload's built-in admin, auth, access control, drafts, versions, list/edit views and media library; write custom code ONLY for the YouTube video flow, the permission system, the public site, and some admin UI touches.

Work in phases. After each phase: pnpm typecheck, lint, build, tests, commit (one commit per phase), short report, then STOP for my OK. Follow the current official Payload docs for the installed version; if the docs differ from this prompt, say so and follow the docs. Follow 08-AGENTS-V1 for all our own code (flat root layout, no `src/`, no `any`, tokens/primitives only, no hex or arbitrary Tailwind values in our components). Payload's own admin UI is styled through its CSS variables, not our Tailwind classes.

## Decisions (defaults; list any you disagree with under "Needs my decision")
1. **Videos are YouTube links only in V1.** Do not port Mux. Do not delete Mux code until I confirm; list every Mux file for removal.
2. **Publishing is a permission.** Every drafts-enabled resource has a `publish` permission. The seeded Editor role does not have it; an Admin can grant it from the Role editor.
3. **"Topics" are renamed "Categories" everywhere:** collection slug `categories`, field `Video.categories`, public route `/categories/[slug]`, reserved slug `categories`, docs. Membership lives on `Video.categories` (editable); order inside a category uses a number field `sortOrder` on Video; the Category page shows its videos through a read-only join field. Report if this is clumsy.
4. **Courses & Events = separate collections** (Events, Campaigns, Announcements, Courses) that share one field-definition module, so each appears in the sidebar like its own type.
5. **Fresh database.** Dev data only; reseed. Do not point Payload at the old Prisma tables.
6. Product rules stay: no public accounts, deny-by-default access, registration links are external, Media is images/PDF only, YouTube player is click-to-load via youtube-nocookie, thumbnails are copied to our storage.
7. **V1 admin scope:** the Content Manager (content), a Settings area with **Administration panel: Users, Roles, Audit Logs**, and the CMS Guide behind a help button. Strapi-style extras (webhooks, API tokens, redirects, i18n, plugins, SSO, extra site config) are V2.
8. Strapi has two kinds of "users". TerraLearn has no public end users, so only **admin-panel users** exist, and they live under Settings, not in the Content Manager list.

## Keep / replace
- KEEP: public site, design tokens, `components/ui`, YouTube parser + tests, VideoPlayer, modal/intercepting routes, category pages, announcements strip, SEO/ISR, rate limiting, forms UI, env validation (extend it), docs' product rules.
- REPLACE: custom /admin pages, `requireRole`/`admin-nav` (admin side), Better Auth (Payload auth for admin users only), Prisma editorial models and repositories (reimplement `lib/repositories/*` on Payload's local API with the same function signatures so pages change as little as possible), `writeAudit` (becomes a hook), BlockNote (Payload rich text, later). The old custom audit-log screen is discarded; Payload's list view replaces it.
- Env (all read through `lib/env.ts`, validated at startup): `PAYLOAD_SECRET` (32+ random characters, never changed after launch), `PAYLOAD_DATABASE_URL` (a NEW, separate database or schema; `DATABASE_URL` stays for Prisma until Phase 7, then the variable may be renamed), `NEXT_PUBLIC_SERVER_URL`, `PREVIEW_SECRET`, the email provider key, and the existing `CLOUDFLARE_*` R2 vars (account ID must be the 32-char hex ID; derive the endpoint).

## Phase 0: install and prove it works (branch)
- Add Payload to the existing Next app per the official "add to existing Next.js project" instructions (check Next/Payload version compatibility first). Postgres adapter, Lexical rich text, `sharp`.
- Temporarily mount the admin at `/cms` (`routes.admin`) so it does not clash with the old `/admin`.
- Users collection with a temporary `role` select (ADMIN | EDITOR), no default; the very first user created becomes ADMIN; afterwards only ADMIN can create users; no public registration through the REST API. Test with curl.
- Media collection on R2 via `@payloadcms/storage-s3` (region auto, endpoint from account ID; use direct client uploads if the installed version supports them, otherwise cap files at ~4 MB). Images + PDF only, alt text required for images. Upload one image end to end.
- Report: admin loads, login works, upload works, curl proof that sign-up is closed.

## Phase 1: users, roles, access, audit (foundations)
- **Roles collection** (`roles`): `name` (unique), `description`, `isSystem` (read-only) and a `permissions` field set GENERATED IN CODE from the config's collections and globals (so a new collection appears automatically): per resource the checkboxes `read`, `create`, `update`, `delete`, plus `publish` where drafts are enabled. Resources: videos, categories, pages, faq, testimonials, logos, announcements, events, campaigns, courses, media, subscribers, inquiries, waitlist, home, siteSettings. NOT in the matrix and not grantable: managing users, managing roles, reading audit logs; those are hard-wired to the system Admin role (prevents privilege escalation).
- Seed two system roles: **Admin** (all permissions; locked, cannot be edited or deleted) and **Editor** (read/create/update on content resources; no publish, no delete, no Audience resources; editable by Admin).
- `Users.role` becomes a relationship to Roles (no default; empty = no access). Replaces the Phase 0 select.
- `can(resource, action)` access factory in `access/`: reads the user's role (cache per request in `req.context`), deny by default (no role, no permission, unknown resource all deny). `publishedOnly` for anonymous readers.
- Publish gate: `beforeChange` on drafts-enabled collections rejects `_status: published` unless `can(resource, 'publish')`.
- Role-editor guards (server-side hooks): permission keys validated against the generated list; `publish` rejected where drafts are off; a role that is assigned cannot be deleted; Admin role immutable; the last Admin user cannot be demoted, cleared or deleted; changes take effect on the next request; every role change is audited.
- **Users and invites:** an Admin creates a user (name, email, role). The server generates a random password and triggers Payload's password-reset email as the invitation ("set your password") through the configured email adapter (Resend; check which adapter the installed version supports). `status`: invited (on invite) -> active (first successful login) -> disabled (blocks login via a `beforeLogin` hook and admin access). `access.admin` allows only users with a role and not disabled. The email never contains a password. No public registration route. Inviting, role changes and disabling are audited.
- **AuditLog collection:** `actor` (relationship) + `actorName` snapshot, `action` (`entity.verb`), `entityType`, `entityId`, `entityLabel` (title snapshot), `metadata` (ids and status changes only; no bodies, emails, messages or tokens), `createdAt`. Read: Admin only. Create: only from hooks (`overrideAccess`). Update/delete: denied to everyone. `writeAudit()` is called from afterChange/afterDelete hooks for Videos, Categories, Events, Campaigns, Announcements, Courses, Pages, FAQ, Testimonials, Logos, Media, Users and Roles. The screen is ACTIVE in V1 (Phase 6).
- `afterChange` hooks call `revalidatePath`/`revalidateTag` for affected public routes.
- Tests (vitest): permission matrix using the local API with `overrideAccess: false` for anonymous, Editor, Admin, no-role and disabled users on every collection; role-editor guard tests (unknown key, publish where drafts off, delete assigned role, last-admin protection, escalation attempts such as an Editor editing roles or users).

## Phase 2: videos and categories
- **Videos** (drafts on): title, slug (unique; reserved words include `categories`), `youtubeUrl` (text, what the admin pastes), read-only `providerVideoId` (unique), `isShort`, canonical `sourceUrl`, `cover` (upload relation to Media), description, `categories` (relationship, hasMany), `sortOrder`, ageMin/ageMax, SEO group (sidebar), transcript.
- `beforeValidate` hook: `parseYouTubeUrl` (strict host allowlist, 11-char ID) -> fixed-URL oEmbed check (3 s timeout, no redirects, Zod-parsed, distinct errors for private/not-found/network) -> duplicate check -> title prefill if empty. Never fetch the pasted URL.
- `afterChange` (on create or when the ID changes): build `i.ytimg.com/vi/{id}/maxresdefault.jpg` (fallback `hqdefault.jpg`) ourselves, with timeout, size cap and image-signature check, create a Media doc (alt = title) and set it as `cover`. On failure save anyway, show "no cover yet" and provide a "Fetch thumbnail again" action. Keep each external call short (serverless time limits).
- Publish gate: a video needs a valid YouTube ID and a cover to publish.
- **Categories** (replaces "Topics"): name, slug, description, cover (Media), `sortOrder`, read-only join of its videos ordered by `Video.sortOrder`. Public route `/categories/[slug]`.
- Reuse the existing parser tests; add hook tests with mocked fetch.

## Phase 3: events and audience
- Shared fields module: title, description, flyer (Media), startsAt, endsAt, ctaUrl (https only), ctaLabel (required when a URL is set), slug. Validation: endsAt >= startsAt. Admin dates are interpreted in Africa/Lagos and stored UTC. Collections: Announcements (null startsAt = already started), Events, Campaigns, Courses (coming soon, no dates required, no price/enrollment).
- **Subscribers, Inquiries, Waitlist** collections: read only through the permission matrix (Admin by default); create/update/delete denied to every API user. Public forms keep using server actions that validate with Zod, rate-limit, then create via the local API with `overrideAccess: true` inside that vetted code only. Inquiry status and subscriber status are selects.
- Rewire the three public forms.

## Phase 4: pages, home, FAQ, testimonials, logos, site settings
- Page-level detail (slugs, block fields, seed, preview, admin experience) lives in PAGES-CMS-PROMPT.md. If the two disagree, that file wins.
- **Seed from what already exists:** extract the content of every hard-coded page (About, Impact, Schools & Partners, Get involved, Contact, Privacy, Terms, Home) into seed data and create them as DRAFTS (idempotent script, `--dry-run`, never overwrites edited content). Do not retype or invent copy. Existing section components become the block renderers.
- **Pages** collection (drafts on) for About, Impact, Schools & Partners, Privacy, Terms and similar: title, slug, Blocks field, SEO group.
- **Home** is a **Global** (single type) with the same Blocks field. Keep today's hard-coded layout as the fallback until it is filled.
- **Site Settings** Global (single type): site name, tagline, contact email, social links (https only), footer text, default share image (Media). The site's own logo lives here. Keep it minimal.
- **FAQ** collection: question, answer (rich text), `placement` (multi-select: General, Courses, Schools & Partners, Get involved), `sortOrder`, published. Public: accessible accordion.
- **Testimonials** collection: quote, name (first name or initials only), role/organization (for example "Teacher, Lagos"), optional photo (adults only), `consentConfirmed` checkbox that is REQUIRED to publish, `sortOrder`, published. Never store or show children's names or photos.
- **Logos** collection (partner/sponsor logo strip, not the site logo): name, logo (Media, alt required), link (https), `sortOrder`, published.
- **Blocks:** HERO, FEATURED_VIDEO, VIDEO_ROW (category or hand-picked videos), ANNOUNCEMENTS (auto), TEXT_MEDIA, FAQ (by placement or hand-picked), TESTIMONIALS, LOGO_STRIP, SCHOOLS_PARTNERS, NEWSLETTER_CTA, COMING_SOON, CTA. Editors cannot inject HTML, CSS or class names. The renderer uses an exhaustive switch so a block without a renderer fails the build.

## Phase 5: public site on Payload (this is where the static pages sync with the CMS)
- Reimplement `lib/repositories/*` with the local API (`overrideAccess: false`, published only). Keep the modal route, category pages, announcements strip, `/courses` tabs and ISR behaviour. Pages stay static; no cookies/session reads in public layouts.
- **Render CMS pages:** `app/(public)/[slug]/page.tsx` renders `pages` by slug (published only, 404 otherwise, on-demand revalidation); Home renders from the `home` global. Block renderers are the moved existing components.
- **Migrate one page at a time, simplest first:** Privacy, Terms, About, Impact, Schools & Partners, Get involved, Contact (has the form), Home last. For each page: publish the seeded draft behind preview only, run the parity check (automatic diff of visible text between the old route and the new page, plus screenshots at 375 and 1280), report differences, wait for my approval, then delete the old route file in its own commit. A leftover static route would shadow the CMS page, so none may remain for a migrated slug.
- Routes that stay code-driven (Explore, video pages, category pages, Courses & Events) must read ONLY from CMS collections, never from Prisma or hard-coded data. Footer text, social links and site name come from the Site Settings global.
- Add a short "what is edited where" table to the CMS Guide and the docs (page -> collection/global/code route).
- Remove unused Prisma reads page by page; do not delete Prisma yet.

## Phase 6: admin look and feel (target: Strapi-style admin)
Reference: a narrow icon rail on the far left; a second sidebar for the selected area; lists as clean tables with search + Filters + a primary button at top right next to a round "?" help button; an edit page with the main form plus a side panel.
- **Reference screenshots (build from them, do not guess):** my Strapi screenshots are in `docs/examples` with their original names; no renaming or index is needed. Add the folder to `.gitignore` (the images show personal browser chrome). Before building each admin screen, look through the images, pick the relevant ones and build the layout, hierarchy, labels, states and spacing you see, using Payload's documented extension points and our tokens/primitives. In each phase report, list which images you used and every deviation with the reason (for example a limit of Payload's extension points). If an image shows a feature this prompt does not cover, put it under "Needs my decision" instead of building it silently. References are for patterns only: no pixel copying, no Strapi logo, icons, names or colours. for icon not existing choose from lucide or react icons
- **Branding (remove all Payload branding):** use the TerraLearn full logo where there is room (login, forgot/reset, unauthorized, not-found, emails) and the TerraLearn submark where space is tight (icon rail, collapsed nav, favicon, loading states). Use `admin.components.graphics.Logo` and `graphics.Icon`, `admin.meta` (title suffix "- TerraLearn CMS", favicon and icons), and our own invitation / reset-password email templates. Check the rendered admin and the emails for any visible "Payload" text or logo and replace it (admin translations for strings that include the product name). SVG assets in `public/brand/` with accessible names ("TerraLearn"); provide light and dark variants only if the theme needs them.
- **Loading and progress feedback (replace the old handling everywhere we own the UI):**
  - **Buttons:** the shared `Button` primitive gets a `loading` prop: a spinner inside the button itself, the width stays fixed (no layout shift), the button is disabled and `aria-busy` (no double submit), and the label may switch to a progressive verb ("Saving..."). Used by every public form and every custom admin action (Invite user, Fetch thumbnail again, Regenerate slug, Open preview, confirmations). Payload's own buttons already show their state; leave them.
  - **Content areas:** skeletons that match the final layout (cards, tables, dashboard cards, Guide) via Suspense / `loading.tsx`, no layout shift, shimmer off under `prefers-reduced-motion`.
  - **Progress bars:** a determinate bar with percentage for file uploads (per file, `role="progressbar"` with `aria-valuenow`), and a thin indeterminate bar at the top for route transitions in our custom admin views and the public site. The clicked nav item shows a small spinner (`useLinkStatus`).
  - **Never** signal loading with `alert()`, `toast.loading`, banner/alert components, full-screen blocking spinners or bare "Loading..." text. Toasts are only for results (success or error).
  - Show indicators only after about 150 ms and keep them visible at least 300 ms to avoid flicker. Screen readers get a visually hidden polite status text (not an alert role); decorative spinners are `aria-hidden`.
  - Find the old handling first (`git grep -nE "toast\.loading|alert\(|Loading\.\.\.|isLoading &&"`), list each hit with its replacement, then migrate.
- **Error screens:** keep Payload's built-in admin screens (login, forgot, reset, unauthorized, not-found) rather than forking them, themed with the TerraLearn logo, colours and plain wording; if I later want custom copy, use the documented `admin.routes` replacement and ask me first. Everything WE own gets branded error screens: public `not-found.tsx`, `error.tsx` and `global-error.tsx` (logo, short friendly message, a "Try again" button using the button loading pattern, a link home, no stack traces or technical detail; log server-side), plus error boundaries around our custom admin components (nav, dashboard cards, Guide, custom cells) with inline retry states, so one failing card never breaks the page. Forms show inline errors, never `alert()`.
- **Custom views are public by default in Payload:** every custom view or route we add (Guide, Settings views, dashboard, preview endpoints) must check the signed-in user and permission on the server and redirect to login or unauthorized. Test anonymous access to each.
- **Icon rail:** Dashboard, Content Manager, Media Library, Settings (gear). User avatar and logout at the bottom.
- **Content Manager sidebar** (title "Content Manager", search box that filters the list, counts next to headings):
  - COLLECTION TYPES: Videos, Categories, Pages, FAQ, Testimonials, Logos, Announcements, Events, Campaigns, Courses.
  - AUDIENCE (permission-based, Admin by default): Subscribers, Inquiries, Waitlist.
  - SINGLE TYPES (Payload globals): Home, Site Settings.
- **Settings sidebar** (title "Settings", Admin role only), heading ADMINISTRATION PANEL: **Users, Roles, Audit Logs**. Nothing else in V1.
  - **Users:** table with name, email, role, status badge (Invited / Active / Disabled), edit action, search, Filters, and a primary button labelled "Invite new user" (custom list header component if the default button cannot be relabelled).
  - **Roles:** list + edit form with the generated permission matrix (grouped, readable labels), Admin role shown locked with an explanation.
  - **Audit Logs:** read-only table, newest first: When, Actor, Action, Entity type, Entity label (link when the item still exists). Filters: actor, entity type, action, date range. No create button; rows are never editable or deletable.
- Show only items the current user may read. Everything is driven by one typed config (`config/admin-nav.ts`) plus the permission helper.
- **Help button "?":** a round icon button in the admin header actions area on EVERY admin page (use the documented header-actions extension point, `admin.components.actions`, if the installed version has it; otherwise use the closest documented alternative and tell me). Tooltip on hover AND keyboard focus: "Learn more from documentation". Same text as `aria-label`. Click opens the CMS Guide at `/admin/guide`, scrolled to the section for the current page (map route prefix to anchor; fall back to the top). It is NOT on the rail or in any sidebar.
- **CMS Guide view** (`/admin/guide`, custom root view, signed-in admin users only; secured on the server because custom views are public by default): static content authored in the repo (Markdown/MDX; not editable in the CMS). Sections with stable anchors: workflow and publishing, adding a YouTube video, categories, events and announcements, pages and blocks, FAQ/testimonials (consent), media and alt text, users and invites, roles and permissions, audit logs. Update it whenever a workflow changes.
- **Login screens:** reuse our existing login page design (logo, copy, layout) on our own route. The page is a client form that POSTs to Payload's REST login endpoint (`/api/users/login`) so Payload sets the session cookie itself: never set the cookie manually and never write a second auth endpoint. Generic error text (no hint whether the email exists), Payload's lockout settings enabled (`maxLoginAttempts`, `lockTime`), `noindex`, redirect to `/admin` on success, and our `beforeLogin` checks (disabled users) still apply because they run inside Payload. Keep forgot-password and reset-password working, since invitations depend on them: either theme Payload's pages or add matching custom pages that call the REST endpoints, and point the invitation email link at the one in use. Do NOT try to fork or monkey-patch Payload's login view. If Payload's `routes.login` / route precedence does not allow a clean custom page, fall back to the default login view themed through the logo graphic, `beforeLogin` text and CSS variables, and tell me why. Google sign-in is out of V1 unless I ask.
- **Theme (custom.scss):** map our brand palette, font and radii to Payload's CSS variables; white-label logo and icon components; light-only by default; keep AA contrast. No `!important` wars; do not copy Strapi's logo or assets.
- **Custom Nav (documented extension points only):** build the two-level sidebar from the config. Icons from lucide-react. Active state by route prefix, `aria-current`, keyboard support, mobile drawer, visible focus. If the extension points do not allow this cleanly, fall back to a grouped single sidebar with icons (`admin.group`, labels, `useAsTitle`) and tell me why.
- **List views:** `defaultColumns`, `listSearchableFields`, thumbnail cell, status pill cell, "Short" badge, default sort, page size, friendly empty-state text. Use the built-in search, filters, columns and bulk actions.
- **Edit views:** meta fields in the sidebar (status, dates, categories, SEO), preview/"Open on site" link, clear validation messages.
- **Dashboard:** role-filtered cards (videos draft/published, upcoming events, pending inquiries, subscribers) and a short recent-activity list read from AuditLog with readable labels.
- Document every override in `docs/admin-customizations.md` so upgrades are manageable. Do not patch or fork Payload internals.

## Phase 7: cutover and cleanup
- Delete the old custom admin and its actions; move Payload to `/admin`. "Staff login" in the footer points to `/admin`. Set the login page `noindex`; update robots.
- Remove Better Auth, Prisma editorial models and unused packages, Mux code (after my OK), old env vars. `git grep` must find no references.
- Rewrite docs: 02-TDD, 03-CMS-Specification (including the topics-to-categories rename, the `/categories/[slug]` route, the Settings area, the help button and the Guide), 04-Backend-Schema (now "collections"), 07-Engineering-Plan, 08-AGENTS-V1 (the permission helper and hooks replace requireRole and writeAudit), 09 (env).
- Re-run the verification checklist; update it for Payload.

## Phase 8: articles (later, out of scope now)

## Acceptance (report each)
1. Sign-up closed: curl `POST /api/users` anonymously and as Editor is rejected; first-user bootstrap works once.
2. Editor cannot publish until an Admin grants `publish` in the Role editor; the change applies on the next request. Editor cannot see Users, Roles, Audit Logs, Settings, or Audience resources; a no-role or disabled user cannot enter the admin.
3. Role editor safety: unknown permission keys rejected; users/roles/audit management cannot be granted through the matrix; Admin role is immutable; an assigned role cannot be deleted; the last Admin cannot be demoted or deleted; an Editor cannot edit roles or users.
4. Admin invites a user by email; the invited user sets a password and logs in with the assigned role; status moves invited -> active; disabling blocks login.
5. Pasting each YouTube URL variant works; lookalike hosts, `javascript:`, userinfo tricks, non-YouTube hosts are rejected; private/embed-disabled videos are rejected; duplicates blocked.
6. The public site makes no request to youtube.com or ytimg.com before play; cover images are served from our storage.
7. An announcement disappears after its end date; an event moves to Past automatically; all dates render in Africa/Lagos.
8. Unpublished or deleted referenced videos never break a page.
9. A testimonial cannot be published without `consentConfirmed`; Logos and FAQ render on the public pages.
10. Audit Logs screen: Admin sees readable entries (actor, action, entity label), filters work, entries are immutable, Editor cannot open it.
11. The "?" button appears on the dashboard, list, edit, Settings and Guide pages, shows "Learn more from documentation" on hover and keyboard focus, and opens the right Guide section. It is not on the rail.
12. The sidebars match the maps in Phase 6 for Admin, and show only permitted items for Editor.
13. Every previously hard-coded page is now served from CMS content; editing and publishing a page in the CMS changes the public page without a redeploy; no static route shadows a CMS slug; the parity report for each page was approved before its old route was deleted.
14. Branding: no Payload logo or the word "Payload" is visible in the admin screens, tab titles, favicon, or emails; the TerraLearn logo and submark appear as specified.
15. Loading: every button action shows an in-button spinner and cannot be double-submitted; lists and cards use skeletons; uploads show a progress bar; route changes show the top bar; the `git grep` for old loading patterns is clean or each hit is justified. Reduced-motion is respected.
16. Errors: public 404 and 500 screens are branded and show no technical detail; a failing dashboard card shows an inline retry without breaking the page; anonymous access to `/admin/guide` and every custom view is redirected.
17. Reference screenshots: each admin screen was built from the relevant images in `docs/examples/raw/`, and the phase report lists the images used and every deviation.
18. Public pages are static; `pnpm build` passes; lint rules pass; keyboard-only pass through the custom nav and the video modal.

## Database migrations
- Schema changes use reviewed Payload migrations only: `pnpm payload migrate:create <name>`, read the generated SQL, commit it, then `pnpm payload migrate`. Set `push: false` on the Postgres adapter so dev auto-sync never mixes with migration files. Never answer a rename/drop prompt blindly; stop and ask me.
- Back up before applying any migration (Neon branch or `pg_dump`), and say which backup you made.
- Phase 4 needs ONE additive migration (pages, blocks, FAQ, testimonials, logos, globals, version tables): no drops, no renames of existing columns.
- Phase 5 should need NO schema migration. If one seems necessary, justify it in the report; it must be its own reviewed migration.
- Seed data is a script (idempotent, `--dry-run`), never part of a migration. Nothing is migrated from the old Prisma database.
- Production: run `payload migrate` as a deploy step after a backup; never rely on dev auto-sync there.

## Rules
Minimal diffs per phase; no unrelated refactors; use documented Payload extension points; ask under "Needs my decision" instead of guessing; do not weaken a rule to make code pass.
