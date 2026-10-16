# TerraLearn V1 — Technical Design Document

## Stack
| Layer | Technology | Responsibility |
|---|---|---|
| Web | Next.js + TypeScript | Public site + CMS |
| UI | Tailwind CSS + design tokens + shared UI primitives | Design system (global tokens in one place, reused everywhere) |
| DB | PostgreSQL | Persistence |
| ORM | Prisma | Type-safe DB access |
| CMS | Custom TerraLearn CMS | Editorial operations |
| Editor | BlockNote core | Article authoring |
| Video | Mux | Upload, encode, stream, thumbnails, VOD analytics |
| Files | Cloudflare R2 | Non-video files |
| Edge | Cloudflare | DNS/WAF/edge |
| Hosting | Vercel | Next.js |
| Email | Resend | Transactional email |
| Analytics | PostHog | Product analytics |
| Payments | Paystack | Deferred |

## Architecture
```text
Visitors/CMS
    ↓
Cloudflare
    ↓
Vercel / Next.js
    ├── PostgreSQL via Prisma
    ├── Mux (video)
    ├── R2 (images/docs)
    ├── Resend (email)
    └── PostHog (analytics)
```

Prefer Server Components. Use Client Components only for editors, uploaders, filters, interactive navigation/forms and player controls.

## Code conventions
Strict TypeScript with one source of truth per type (validation schema or Prisma, never duplicated). Styling is token-first: design values live in the Tailwind theme and `globals.css`, components are built from shared primitives in `src/components/ui/`. Full rules are in 08-AGENTS-V1.

## Routes
```text
app/(public)/...
app/(admin)/admin                (dashboard)
app/(admin)/admin/content
app/(admin)/admin/videos         (Content filtered to VIDEO + Mux status)
app/(admin)/admin/topics
app/(admin)/admin/programs       (nav label: Courses & Events)
app/(admin)/admin/pages
app/(admin)/admin/media
app/(admin)/admin/team
app/(admin)/admin/subscribers
app/(admin)/admin/inquiries
app/(admin)/admin/users          (ADMIN only)
app/(admin)/admin/audit-logs     (ADMIN only)
app/(admin)/admin/settings       (ADMIN only)
app/(admin)/admin/guide          (static help, all roles)
app/api/...
```

## Video architecture
`CMS → authenticated server request → Mux Direct Upload URL → browser → Mux → webhook → DB → playback`. Never proxy large video bodies through Vercel. Verify webhook signatures and make processing idempotent/retry-safe.

## Page architecture
Pages store approved structured section data. They are not a generic Wix/Webflow builder. Engineering controls section types, layout, responsive behavior and accessibility; CMS controls content inside those sections.

## Media architecture
`Video → Mux`; `Image/Document → R2`; metadata → PostgreSQL.

## Environment
Local: `http://localhost:3000`; Staging: `https://staging.terralearn.org`; Production: `https://terralearn.org`. Recommended flow: feature branch → Vercel Preview → develop → staging → main → production. Separate DBs and credentials.

## Security
Server-side RBAC; input validation; rate limiting; secure sessions/cookies; signed upload controls; Mux webhook verification; idempotency; secret management; audit logs; least privilege; no secrets in `NEXT_PUBLIC_*`.

## Performance
Use optimized images, lazy loading, server rendering, CDN-backed media, narrow cache invalidation, database indexes and pagination. Mux handles video delivery.

## Observability
PostHog for product analytics; structured server logs for provider/database failures; audit logs for important CMS mutations.
