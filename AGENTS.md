# TerraLearn — AGENTS.md

## Purpose & Scope Guardrail

This is the authoritative engineering and AI-coding-agent guide for TerraLearn.

TerraLearn is an environmental education and storytelling platform operating from Nigeria, initially serving young people aged 5–17 while also supporting parents, teachers, schools, NGOs, government organizations, donors, and partners.

The product should feel warm, youthful, visual, African-contextual, accessible, and credible without becoming corporate or childish.

### V1 Scope Guardrail
TerraLearn V1 is a **content platform + custom CMS**, not an LMS.

**Explicitly OUT OF SCOPE for V1**:
- Student accounts, student dashboards, and public registration
- School accounts, school dashboards, and school management
- Course enrollment, lessons, lesson progress, certificates, access codes
- Learning payments and Paystack integration (deferred)
- Arbitrary page builders
- Automatic social ingestion and automatic Google Drive ingestion
- Recommendation engines
- Mux Live (unless an actual V1 event requires it)

## 1. Core Engineering Principles

1. Prefer simple, maintainable solutions over unnecessary abstraction.
2. Reuse existing project patterns before introducing new patterns.
3. Keep the public website/content experience separate from learning-platform concerns.
4. Keep business logic out of presentation components.
5. Validate untrusted data at system boundaries.
6. Treat accessibility, security, SEO, and performance as requirements.
7. Build for future growth without prematurely building enterprise complexity.
8. Do not add dependencies when existing code or platform capabilities solve the problem.
9. Make changes small, focused, and reversible.
10. Never silently change product requirements.

## 2. Architecture

TerraLearn V1 consists of:

- Public website (`app/(public)/...`)
- Custom TerraLearn CMS (`app/(admin)/admin/...`)
- PostgreSQL database accessed via Prisma ORM
- Mux for video upload, encoding, streaming, thumbnails, and VOD analytics
- Cloudflare R2 for images, covers, PDFs, and non-video assets
- Cloudflare DNS/WAF/edge
- Resend for transactional emails (newsletter, inquiries)
- PostHog for product and video analytics
- Vercel hosting Next.js

CMS-managed content includes pages (structured sections), stories, videos, topics, team members, featured content, and program/course marketing announcements (Coming Soon waitlist).

Application data includes users (ADMIN/EDITOR only), topics, content, mux videos, media, pages, programs, subscribers, inquiries, waitlist entries, and audit logs.

Use clear layers:

- UI/presentation (`src/components/ui/` primitives and domain components)
- Feature/application logic
- Server/API logic (Server Actions, route handlers)
- Data access (Prisma repositories/queries)
- External integrations (Mux, R2, Resend, PostHog)

## 3. Technology Standards

The approved V1 stack:

- **Next.js** (App Router, Server Components preferred)
- **TypeScript** (`strict: true`, no `any`, `@ts-ignore`, or unvalidated assertions)
- **Tailwind CSS** (design tokens in `@theme` / `globals.css` only; no arbitrary/one-off values)
- **PostgreSQL** + **Prisma ORM**
- **Custom TerraLearn CMS** (no headless WordPress or third-party CMS)
- **BlockNote core** for rich article authoring
- **Mux** for video hosting and playback
- **Cloudflare R2** for non-video files
- **Resend** for transactional email
- **PostHog** for privacy-conscious analytics
- **Zod** for schema validation
- **Paystack** is **DEFERRED** (no payment tables or webhooks in V1)

## 4. TypeScript

**Compiler Configuration**
- `strict: true` plus `noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`. Never loosen `tsconfig` to bypass errors.
- Use `import type` for type-only imports. Use `@/` alias; avoid deep relative imports (`../../../`).

**Banned without a written justification**
- `any`, `@ts-ignore`, non-null assertion (`!`), and unvalidated `as` casts to silence the compiler.
- If data is genuinely unknown (request bodies, webhook payloads, CMS JSON), type it `unknown` and narrow with a Zod schema.
- Allowed: `as const` and `satisfies`.

**One source of truth per type. Never redeclare.**
- External/user input: one validation schema in `src/lib/validation/`. Type is `z.infer<typeof schema>`.
- Database shapes: derive directly from Prisma (`Prisma.ContentGetPayload<...>`). Do not write a manual second copy of a model.
- Enums: import Prisma enums (`UserRole`, `ContentType`, `ContentStatus`, `ArticleFormat`, `MediaType`, `ProgramType`). Do not retype them as string literal unions.
- Shared domain types live in `src/types/`. Component props live next to the component and are exported as `Props`.
- Primitive-wrapping components extend `ComponentPropsWithoutRef<"element">`.

**Shared mutation contract**
- Every server action and API endpoint must return `ActionResult<T>`:
```ts
type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string; fieldErrors?: Record<string, string[]> } };
```

**Environment validation**
- All environment variables are validated once in `src/env.ts` (server and client separate). No `process.env` calls elsewhere in the application. Server-only modules import `server-only`.

## 5. Naming

Files should describe responsibility:

```text
content-card.tsx
newsletter-form.tsx
course-service.ts
content.repository.ts
```

Components use PascalCase:

```text
ContentCard
NewsletterForm
CourseHero
```

Functions and variables use camelCase:

```ts
getPublishedContent()
createEnrollment()
isAuthenticated
```

Use `UPPER_SNAKE_CASE` only for true constants.

Use one consistent database naming convention.

## 6. Next.js

### Server/client components

Prefer Server Components by default.

Use `"use client"` only when browser APIs, React state/effects, event handlers, or client-only libraries require it.

Do not turn an entire page into a Client Component because one child needs interactivity. Keep client behavior as close as possible to the interactive component.

### Data

- Fetch public data server-side when appropriate.
- Cache/revalidate published content where useful.
- Never expose private server data to clients.
- Never put secrets in client code.

### Public IA & URLs

Public navigation:
- Public header: `Explore`, `About`, `Impact`, `Schools & Partners`, `Courses` (Coming Soon waitlist), plus a `Get involved` CTA to `/get-involved`.
- **No sign-in or account links in the public UI**. Staff log in at `/login` via a discreet footer link.

Key URLs:
```text
/
/explore
/explore/[slug]
/about
/impact
/schools-partners
/partners
/get-involved
/contact
/courses
/privacy
/terms
```

### Admin Navigation Rules
- The CMS sidebar, mobile drawer, page titles, and route guards read from **one typed config** (`src/config/admin-nav.ts`). Never hard-code admin links elsewhere.
- Hiding a nav item is cosmetic; every `/admin/*` route, server action, and API handler must enforce the role server-side using `requireRole(...)`.
- Adding an admin page requires: the route, a nav config entry, permission matrix verification, a server-side guard, and loading/empty/error states.
- Videos and Articles remain filtered views of `Content`. Courses & Events remains `Program` (coming-soon waitlist only). No `Event` model or ticket registration.
- Audit logs display human-readable entity labels, not raw IDs.

## 7. Components

Components should have one clear responsibility.

Prefer:

```text
CourseCard
CourseGrid
CourseFilters
```

over one component containing an entire page.

Keep props minimal and typed. Do not pass full database records when a smaller view model is sufficient.

Do not create abstractions until there is a real repeated pattern.

Avoid vague abstractions such as `UniversalCard`, `UniversalThing`, or `helper.ts` unless their purpose is genuinely broad and clear.

## 8. UI and Styling (Tailwind CSS)

TerraLearn's visual direction:
- Warm, curious, optimistic, African-contextual, editorial, credible, action-oriented, and media-rich.
- Avoid: corporate/boring NGO styling, excessively childish UI, excessive gradients/animations, generic stock photos, dashboard-style public pages, and huge text blocks.

**Strict Styling Rules**
1. **Tokens are the only source of design values.** Colors, fonts, type scale, spacing, radius, shadows, breakpoints, and motion are defined once in the Tailwind theme (`@theme` in `app/globals.css`).
2. **Use semantic token names, not raw palette values.** Use `bg-surface`, `text-ink`, `border-line`, etc., not raw palette values or ad-hoc colors.
3. **No one-off or arbitrary values.** No hex codes, no arbitrary classes (`w-[413px]`, `mt-[13px]`, `text-[17px]`). If a value is needed, define it as a design token first.
4. **Global styles live exclusively in `app/globals.css`**: base layer (typography, focus ring, reduced motion, selection), tokens, and minimal component utilities. No CSS Modules, no per-component CSS files, no inline `style` (except dynamic values passed as CSS variables).
5. **Reuse order**: token → shared UI primitive → existing component → new component.
6. **Shared primitives** live in `src/components/ui/` (`Button`, `Card`, `Badge`, `StatusBadge`, `Input`, `Container`, `Section`, `Heading`, `Prose`). They own variants, sizes, interactive states, and accessibility. Public pages and CMS share these primitives.
7. **Class merging goes through one `cn()` helper** (`src/lib/cn.ts`). Components accept `className` and merge it last.
8. **Never build class names dynamically.** `bg-${color}` is invisible to Tailwind. Map typed values to full class strings (`const align = { left: "text-left", center: "text-center" } satisfies Record<Align, string>`).
9. **CMS never supplies classes or CSS.** The CMS supplies approved enum values (alignment, tone, width) that engineering maps to classes.
10. **Layout consistency**: Every page and section uses `Container` and `Section` for width and vertical rhythm. Responsive design is mobile-first:
    - 360–390px mobile
    - 768px tablet
    - 1024px desktop
    - 1440px large desktop

## 9. Accessibility

Accessibility is mandatory.

Every feature must consider:

- Keyboard navigation
- Visible focus states
- Semantic HTML
- Screen-reader labels
- Color contrast
- Accessible form errors
- Captions
- Transcripts where required
- Reduced-motion preferences
- Logical heading hierarchy

Never use color alone to communicate meaning.

Provide meaningful alt text for informative images and avoid unnecessary alt text for decorative images.

## 10. Content and Media

TerraLearn is a storytelling platform, so content quality is part of the product.

Video should support:

- Captions
- Transcripts where required
- Poster/thumbnail images
- Efficient loading
- CDN/external hosting

Content models should be able to represent appropriate metadata such as title, slug, description, thumbnail, video URL/provider, transcript, topic, age range, duration, publication status, and publication date.

Do not hard-code editorial content that should be CMS-managed.

## 11. CMS & Content Architecture

The founder and editorial team must be able to manage normal editorial content without developer involvement.

### Central Content Model
- A single `Content` model supports both `VIDEO` and `ARTICLE`.
- Do not build separate CMS engines for videos and articles; they are filtered views of `Content`.
- Articles support formats: `EXPLAINER`, `HOW_TO`, `GUIDE`, `STORY`, `NEWS` (How-To is a format, not a separate system).
- Article body authored with BlockNote core, stored as structured JSON.

### Video Architecture
- **Mux is the video system of record.**
- Direct browser uploads via short-lived Mux Direct Upload URLs issued by the server.
- **Never proxy video payloads through Vercel or store videos in Cloudflare R2.**
- Mux webhooks update processing state; webhooks must verify signatures and execute idempotently.
- Support captions, transcripts, and thumbnails.

### Media & Files
- **Cloudflare R2** stores non-video assets: team photos, article/page covers, OG images, reports, brochures, and downloadable documents.
- Managed via the CMS Media Library with alt-text requirements and reuse.

### Structured Pages
- Permanent pages (`Page`) store approved structured section data from an engineering-controlled catalog (`HERO`, `FEATURED_VIDEO`, `FEATURED_CONTENT`, `TOPIC_GRID`, `TEXT_MEDIA`, `WHY_TERRALEARN`, `COMING_SOON`, `SCHOOLS_PARTNERS`, `NEWSLETTER_CTA`, `CTA`).
- CMS users edit copy, approved media, content references, CTAs, and SEO—they cannot inject arbitrary HTML, JavaScript, or custom CSS.

### Workflow
- `DRAFT → READY_FOR_REVIEW → PUBLISHED`.
- Changes requested sends content back to `CHANGES_REQUESTED → DRAFT`.
- Published content can be `ARCHIVED`.
- "Save Draft" never publishes. Publishing requires authorization and cache revalidation.
- Unpublished preview requires authorization, is non-indexable, and renders using production visual templates.

## 12. API and Backend

Every protected endpoint must perform appropriate:

1. Authentication
2. Authorization
3. Input validation
4. Business-rule validation
5. Error handling
6. Rate limiting where abuse is possible
7. Safe response shaping

Never trust:

- Client-side validation
- Hidden form fields
- Client-provided roles
- Client-provided prices
- Client-provided payment status
- IDs merely because they came from the UI

Server-side validation is authoritative.

Never expose stack traces, database internals, credentials, tokens, or sensitive data to clients.

## 13. Authentication and Authorization

Authentication answers: **Who is this user?**

Authorization answers: **What is this user allowed to do?**

Never treat authentication as authorization.

V1 CMS roles are strictly:

- **ADMIN**: Full access (content, topics, pages, programs, media, users, audit logs, settings).
- **EDITOR**: Content, topics, pages, programs, media, team, video/article management and publishing.
- `TeamMember` is a public team profile, not a system role.

There are **no STUDENT or SCHOOL roles** in V1. Public user registration is disabled. CMS users are provisioned explicitly.

Rules:
- A user cannot remove or deactivate their own access.
- The last ADMIN cannot be demoted or deactivated.
- Enforce permissions server-side on every route, server action, and API endpoint. Hiding a UI button is never sufficient authorization.

## 14. Database

### Core Entities (V1 Schema)
- `User` (id, email, name, role `UserRole: ADMIN | EDITOR`, status, timestamps)
- `TeamMember` (name, roleTitle, bio, photoUrl, socialUrl, sortOrder, published, userId)
- `Content` (type `ContentType: VIDEO | ARTICLE`, status `ContentStatus: DRAFT | READY_FOR_REVIEW | CHANGES_REQUESTED | PUBLISHED | ARCHIVED`, title, slug, excerpt, description, body JSON, coverMediaId, authorId, articleFormat, ageMin, ageMax, featured, publishedAt, seoTitle, seoDescription)
- `Topic` (name, slug, description, sortOrder, coverMediaId)
- `ContentTopic` (contentId, topicId, sortOrder)
- `MuxVideo` (contentId unique, providerAssetId, playbackId, status, duration, thumbnailUrl)
- `ExternalVideo` (contentId unique, provider `VideoProvider: YOUTUBE`, providerVideoId, sourceUrl, isShort)
- `Media` (type `MediaType: IMAGE | DOCUMENT`, filename, url, storageKey, mimeType, size, width, height, altText)
- `Page` (slug unique, title, status `PageStatus`, sections JSON, seoTitle, seoDescription, publishedAt)
- `Program` (title, slug unique, type `ProgramType: COURSE | EVENT | CAMPAIGN | ANNOUNCEMENT`, description, targetAudience, launchText, startsAt, endsAt, ctaUrl, ctaLabel, flyerMediaId, imageUrl, published)
- `WaitlistEntry` (name, email unique, role, createdAt)
- `Subscriber` (email unique, status, source, subscribedAt, unsubscribedAt)
- `Inquiry` (name, email, organization, category, message, status)
- `AuditLog` (actorId, action `entity.verb`, entityType, entityId, metadata JSON, createdAt)

### Explicitly Absent from V1
Do **NOT** create database models or migrations for:
`Enrollment`, `Lesson`, `LessonProgress`, `Certificate`, `School`, `SchoolMembership`, `AccessCode`, `StudentProfile`, `Payment`, `CourseProgress`, or `Recommendation`.

Database rules:
- Use foreign keys for relationships.
- Add indexes for common query paths (e.g. `[status, publishedAt]`, `[type, status]`, `[featured, publishedAt]`).
- Use unique constraints where required (slugs, emails).
- Use transactions for atomic operations.
- Use Prisma migrations for schema changes.

## 15. Payments (DEFERRED)

Payment functionality and Paystack integration are **out of scope for V1**.
No payment models, endpoints, or webhooks should be introduced in V1. Courses and events provide coming-soon waitlist CTAs only.

## 16. Forms

Every important form needs:

- Client-side usability validation
- Server-side validation
- Loading state
- Success state
- Error state
- Accessible labels
- Clear error messages
- Spam/rate-limit protection where appropriate

Relevant forms include newsletter, waitlist, contact, school inquiry, and future enrollment/payment forms.

## 17. SEO

Public pages should include:

- Meaningful titles
- Meta descriptions
- Canonical URLs where appropriate
- Open Graph metadata
- Semantic headings
- Sitemap
- Robots configuration
- Structured data where justified
- Descriptive image alt text

SEO must not degrade content quality or user experience.

## 18. Performance

Prioritize mobile performance.

Prefer:

- Server rendering where appropriate
- Static generation/ISR where appropriate
- CDN media
- Responsive images
- Lazy loading
- Minimal client JavaScript
- Efficient database queries
- Appropriate caching

Avoid unnecessary large dependencies, unoptimized images, excessive client components, repeated database queries, and blocking third-party services.

## 19. Security

Never commit:

- API keys
- Passwords
- Database credentials
- Payment secrets
- OAuth secrets
- CMS credentials
- Private tokens

Use environment variables/platform secret management.

Validate and sanitize external input.

Do not log passwords, tokens, payment secrets, or sensitive personal information.

## 20. State Management

Use the simplest state mechanism that solves the problem.

Preference order:

1. Server state/server rendering
2. URL state for shareable search/filter state
3. Local component state
4. Shared client state only when genuinely necessary

Do not introduce a global state library merely to avoid passing a small number of props.

## 21. Testing

### Unit

Use for pure functions, validation, business rules, and data transformations.

### Integration

Use for APIs, database operations, authentication/authorization boundaries, and important external-service adapters.

### E2E

Prioritize:

- Content discovery
- Content detail
- Newsletter signup
- Waitlist signup
- School inquiry
- Authentication
- Course enrollment
- Learning progress
- Payment flow when implemented

Test user-visible behavior rather than implementation details.

## 22. Git

Prefer focused commits:

```text
feat: add content detail page
fix: handle invalid newsletter submissions
refactor: extract content repository
docs: update architecture guide
test: add enrollment validation tests
chore: update dependencies
```

Do not mix unrelated changes or reformat unrelated files.

Before completion, review the diff and remove debugging code and accidental files.

## 23. AI Coding Agent Rules

Before modifying code:

1. Read `AGENTS.md`.
2. Inspect the repository structure.
3. Inspect the relevant existing files.
4. Identify established patterns.
5. Read relevant project documentation.
6. Determine affected dependencies.
7. Make the smallest coherent change.

While modifying code:

- Reuse existing patterns.
- Do not rewrite working architecture without a requirement.
- Do not modify unrelated files.
- Do not remove functionality without explicit instruction.
- Do not invent APIs, fields, environment variables, or CMS fields.
- Do not assume packages are installed.
- Do not add dependencies without justification.
- Preserve security, accessibility, responsiveness, and SEO.

When requirements are ambiguous, use the least destructive interpretation. If the ambiguity affects architecture, data, authentication, payments, security, or major UX, surface the decision rather than silently inventing one.

After changes:

- Run relevant lint/type checks.
- Run relevant tests.
- Run the build when appropriate.
- Inspect the final diff.
- Report what changed, checks performed, important decisions, and known limitations.

## 24. DO / DON'T

### DO

- Keep components focused.
- Validate data server-side.
- Use semantic HTML.
- Build mobile-first.
- Keep editorial content CMS-managed.
- Keep video delivery efficient.
- Make forms accessible.
- Separate authentication from authorization.
- Use database constraints.
- Protect sensitive endpoints.
- Reuse existing patterns.
- Document architectural changes.
- Keep public content fast and SEO-friendly.
- Design for English first while keeping localization possible.
- Treat captions/transcripts as first-class content requirements.

### DON'T

- Don't put secrets in client code.
- Don't trust client-side validation.
- Don't trust client-supplied payment amounts.
- Don't expose database records unnecessarily.
- Don't make every component a Client Component.
- Don't hard-code CMS-managed content.
- Don't build giant monolithic components.
- Don't add dependencies without justification.
- Don't over-engineer V1.
- Don't introduce global state unnecessarily.
- Don't make the site look like a corporate NGO portal.
- Don't make the interface excessively childish.
- Don't animate without a UX reason.
- Don't sacrifice accessibility for visual effects.
- Don't silently change architecture.
- Don't rewrite unrelated code.
- Don't remove working features while implementing new ones.

## 25. Definition of Done

A feature is complete only when:

- Requirements are implemented.
- Existing functionality still works.
- TypeScript passes.
- Lint passes where configured.
- Relevant tests pass.
- Loading/error/empty states are handled.
- Responsive behavior is verified.
- Accessibility requirements are addressed.
- Server-side validation exists for untrusted input.
- Authorization is correct for protected features.
- SEO is addressed for public pages.
- No secrets are exposed.
- No unnecessary dependency was added.
- Documentation is updated when architecture or behavior changes.
- The final diff contains only intended changes.

## 26. Project Documentation

Keep these documents coordinated as the authoritative V1 documentation suite in `docs/`:

- `00-README.md` — V1 scope and source of truth
- `01-PRD.md` — Product requirements document
- `02-TDD.md` — Technical design document
- `03-CMS-Specification.md` — Custom CMS specification and permission matrix
- `04-Backend-Schema.md` — Database schema, enums, models, and absent models
- `05-App-Flow.md` — User and application flows
- `06-Design-Brief.md` — UX and visual design direction
- `07-Engineering-Plan.md` — Build order, dependencies, tasks, and acceptance
- `08-AGENTS-V1.md` — Authoritative developer and AI coding agent rules
- `09-Environment-and-Integrations.md` — Infrastructure, domains, and provider setup
- `10-Data-and-Content-Governance.md` — Content checklist, youth data privacy, and operations
- `INDEX.md` — Documentation index and V1 scope lock summary

When documentation conflicts:

1. Current explicit product requirements take precedence for product behavior.
2. Security and data integrity take precedence over convenience.
3. Current deliberate architecture decisions take precedence over old assumptions.
4. Update affected documentation after a deliberate change.

## 27. TerraLearn Product Guardrail

The product must remain centered on:

> To bridge environmental and developmental education gaps with storytelling.

The main public experience should support the journey:

**Discover → Watch → Explore → Learn → Join**

Credibility should come from real content, accessibility, clarity, measurable impact, and a professional product experience—not from excessive corporate styling.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
