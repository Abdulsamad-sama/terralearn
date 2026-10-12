# TerraLearn V1 — Developer & AI Agent Rules

## Scope guardrail
V1 is a content platform + custom CMS. Student/school accounts, dashboards, enrollment, lessons/progress, certificates, access codes, payments, LMS and Paystack are out of scope.

## Rules
1. Prefer Server Components.
2. Use Client Components only for browser interaction.
3. Use Prisma for DB access.
4. Validate all external/user input.
5. Enforce authorization server-side.
6. Mux = video; R2 = non-video.
7. Resend = email; PostHog = analytics.
8. Never expose secrets.
9. Use migrations and indexes.
10. Audit important CMS mutations.
11. Public header: Explore, About, Impact, Schools & Partners, Courses, plus a 'Get involved' CTA to /get-involved. No sign-in or account links anywhere in the public UI. Staff log in at /login via a footer link.

## Content & Video Library
- A video is one item in a single video library (`Content` with `type = VIDEO`).
- A video source is **Mux direct upload** OR **external link (YouTube)**. A video is **never a raw URL on Content**.
- Everything else (home page slots, explore, topic pages, articles) REFERENCES library videos by id (`contentId`). Never hard-code a video or paste a video URL into a page or section.
- Exactly one valid video source is required to publish: either `muxVideo` (status = `READY`) OR `externalVideo` (provider = `YOUTUBE`). Enforced via Zod publish schema and the server function `assertVideoSource`.
- Video Player: YouTube uses a **click-to-load facade** (cover image + play button; no iframe until click, loaded from `https://www.youtube-nocookie.com/embed/{id}?autoplay=1&rel=0&playsinline=1`). Mux player is used for Mux videos when status is READY. Define theme aspect tokens for 16:9 and 9:16 (Shorts); never use arbitrary aspect classes.
- Articles support formats `EXPLAINER`, `HOW_TO`, `GUIDE`, `STORY`, `NEWS` authored via BlockNote, referencing library videos by `contentId` and Media images by `mediaId`.

## Pages
Fixed slots for Home (`FEATURED_VIDEO { contentId }`, `VIDEO_ROW { topicId | contentIds[] }`, `ANNOUNCEMENTS`), approved section types for other pages. Never permit arbitrary imports, scripts or executable code.

## Publishing
Explicit publish action only. Workflow: DRAFT → READY_FOR_REVIEW → PUBLISHED; CHANGES_REQUESTED returns to DRAFT; PUBLISHED → ARCHIVED.

## API mutation contract
Authenticate → authorize → validate → execute → audit where appropriate → predictable result. Every server action and API endpoint returns `ActionResult<T>`.

## Webhooks
Verify authenticity; handle retries/idempotency; avoid duplicate mutation; log actionable failures.

## AI coding workflow
Inspect existing implementation first; reuse patterns (search for an existing type, schema, token, UI primitive or component before writing a new one); avoid new dependencies without need; preserve unrelated behavior; do not invent APIs/env vars; do not bypass auth; do not rewrite unrelated files; make the smallest safe change.

## Admin navigation rules
- The CMS sidebar, mobile drawer, page titles and route guards read one typed config (`src/config/admin-nav.ts`). Never hard-code admin links elsewhere.
- `Videos` is the primary entry point while only videos exist; `Content` is hidden in the sidebar for now (route and nav config entry preserved for later).
- Hiding a nav item is cosmetic. Every admin route, server action and API handler must still enforce the role server-side via `requireRole(...)`.
- A new admin page needs: route, nav config entry, permission-matrix row in 03-CMS-Specification, server guard, and loading/empty/error states.
- Courses & Events manages `Program` (coming-soon waitlist, events, campaigns, announcements); do not add an Event model or ticket registration.
- Audit log UI shows human-readable entity labels, not raw IDs.

## TypeScript rules
**Compiler**
- `strict: true` plus `noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`. Never loosen `tsconfig` to make an error go away.
- Use `import type` for type-only imports. Use the `@/` alias; no deep relative imports (`../../../`).

**Banned without a written reason in the PR**
- `any`, `@ts-ignore`, non-null assertion (`!`), and `as` casts used to silence the compiler.
- If a type is genuinely unknown (request bodies, webhook payloads, JSON columns, CMS section JSON), type it `unknown` and narrow with a schema. `@ts-expect-error` is allowed only with a comment saying why.
- Allowed: `as const` and `satisfies`.

**One source of truth per type. Never redeclare.**
- External/user input: one validation schema (Zod unless the repo already uses another) in `src/lib/validation/`. The TS type is `z.infer<typeof schema>`. The same schema validates on the server and drives form validation on the client.
- Database shapes: derive from Prisma (`Prisma.ContentGetPayload<...>`). Do not hand-write a second copy of a model.
- Enums: import Prisma enums (`ContentType`, `ArticleFormat`, workflow status, `UserRole`). Do not retype them as string literals.
- Shared domain types that are not DB or input shapes live in `src/types/`. Component props live next to the component and are exported as `Props`.
- Primitive-wrapping components extend `ComponentPropsWithoutRef<"element">` instead of re-listing HTML attributes.

**Shared types every feature reuses**
- `ActionResult<T>` = `{ ok: true; data: T } | { ok: false; error: { code: string; message: string; fieldErrors?: Record<string, string[]> } }`. Every API route and server action returns it. This is the "predictable result" in the mutation contract.
- Page sections: a discriminated union on `type`, plus one registry `satisfies Record<SectionType, SectionDefinition>` so adding a section type without its component, schema and editor fails the build. Switches over unions end in `assertNever`.

**Environment**
- All env vars are parsed once in `src/env.ts` (server and client schemas separate). No `process.env` anywhere else. Server-only modules import `server-only`. Only validated vars appear in code; do not invent new ones.

**Lint and CI** (enforced, not advisory)
- `@typescript-eslint`: `no-explicit-any`, `no-non-null-assertion`, `consistent-type-imports`, `no-floating-promises`, `no-unused-vars`.
- `typecheck` (`tsc --noEmit`) must pass before merge.

## Styling rules (Tailwind CSS)
**Global first. Style once, reuse everywhere.**
1. **Tokens are the only source of design values.** Colors, fonts, type scale, spacing, radius, shadows, breakpoints and motion are defined once in the Tailwind theme: `@theme` in `app/globals.css` (Tailwind v4) or `theme.extend` in the Tailwind config (v3). Check which the repo uses before editing.
2. **Use semantic token names, not raw palette values.** `bg-surface text-ink border-line`, not `bg-green-700` or `text-[#1a3d2b]`. Re-branding or adding a theme then means changing one file.
3. **No one-off values.** No hex codes, no arbitrary values (`w-[413px]`, `mt-[13px]`, `text-[17px]`) in components. If the design needs a value that is not in the scale, add a token, then use it.
4. **Global styles live only in `app/globals.css`**: base layer (typography, focus ring, reduced motion, selection), tokens, and a very small `@layer components` set. No CSS Modules, no per-component CSS files, no styled-jsx, no inline `style` (the one exception is passing a dynamic value as a CSS variable).
5. **Reuse order:** token → shared UI primitive → existing component → new component. A new style or component is the last resort.
6. **Shared primitives** live in `src/components/ui/` (e.g. `Button`, `Card`, `Badge`, `StatusBadge`, `Input`, `Container`, `Section`, `Heading`, `Prose`). They own variants, sizes, states (hover, focus-visible, disabled, loading, error) and accessibility. Variants are a typed map or the repo's existing variant helper; do not add a new dependency for it. The public site and the CMS share these primitives; the CMS may use a denser size variant, not a separate set.
7. **Domain components compose primitives** (`ContentCard`, `TopicCard`, section components). They do not re-style them. If the same utility string appears in two places, extract it into a primitive.
8. **Class merging goes through one `cn()` helper** (`src/lib/cn.ts`). Components accept `className` and merge it last.
9. **`@apply` only where a component cannot be used**: rich-text output (`Prose`/BlockNote content) and third-party markup (Mux player, embeds). Everywhere else use a React component.
10. **Never build class names dynamically.** `bg-${color}` is not seen by Tailwind and silently fails. Map a typed value to a full class string (`const align = { left: "text-left", center: "text-center" } satisfies Record<Align, string>`).
11. **The CMS never supplies classes, CSS or arbitrary styles.** It supplies approved enum values (alignment, tone, width) that engineering maps to classes. This keeps "engineering controls layout and design tokens".
12. **Layout consistency:** every page and section uses `Container` and `Section` for width and vertical rhythm. Responsive design is mobile-first using only theme breakpoints.
13. **Accessibility lives in the system, not each page:** global `:focus-visible` ring, minimum tap target size on interactive primitives, `motion-reduce` variants for animation, contrast-checked color pairs in tokens, and status shown with text or icon, never color alone.
14. **Formatting:** `prettier-plugin-tailwindcss` sorts classes. Do not hand-order them.

## Definition of Done
Feature meets acceptance criteria; typecheck/build pass; auth/validation present; UI states handled; responsive/accessibility considered; appropriate tests; scope respected; docs updated when architecture changes; no `any`, `@ts-ignore` or unvalidated casts; types derived from schema/Prisma rather than duplicated; no raw hex, arbitrary Tailwind values or dynamically built class names; new UI built from shared tokens and primitives.
