# TerraLearn Architecture & Layer Rules

TerraLearn is a content and storytelling platform built on **Next.js 16**, **Payload CMS 3.90+**, and **PostgreSQL (Neon)**.

## Layer Table

| Layer | Directory | Responsibility | Inbound Rules | Outbound Rules |
| :--- | :--- | :--- | :--- | :--- |
| **App** | `app/` | Routing, layouts, error boundaries, page wrappers, Server Actions, Route Handlers. | Entry point for HTTP requests and Next.js renderer. | Imports from `components/`, `features/`, `lib/`. Never imports private CMS internals or sends raw emails directly. |
| **Components** | `components/` | Visual presentation and UI components: UI primitives (`components/ui`), public layout/sections, and Payload custom admin components (`components/admin`, `components/payload`). | Imported by `app/`, other presentation components. | Cannot import database drivers directly. Calls Server Actions or repositories. Uses `@/lib/cn` for styling. |
| **Features** | `features/` | Domain-specific application flows (e.g., `features/conversion`). Self-contained slices containing schemas, services, and actions. | Imported by `app/` and relevant components. | Imports from `lib/` and Payload Local API. Encapsulates business logic, data deduplication, and input validation. |
| **CMS** | `components/payload/` (and Payload config) | Payload CMS collections, globals, field blocks, access control matrices, hooks, and lifecycle management. | Imported by `payload.config.ts`, repositories, and auth callback routes. | Interacts directly with Payload Local API and `lib/cms/revalidate.ts`. Does not depend on public UI presentation components. |
| **Lib** | `lib/` | Cross-cutting infrastructure, repositories, caching, email adapters, validations, rate limiting, and environment configs. | Imported by all upper layers (`app/`, `components/`, `features/`, `cms/`). | No circular dependencies. Server-only utilities (`lib/env.ts`, `lib/email/adapter.ts`, repositories) are strictly guarded. |

## Data & Content Access Patterns

```mermaid
flowchart TD
    Browser[Public Visitor / Browser] -->|HTTP GET| AppRouter[Next.js App Router app/(public)]
    AppRouter -->|Repository Call| Repositories[lib/repositories/]
    Repositories -->|withCache + Cache Tags| NextCache[Next.js Data Cache / unstable_cache]
    Repositories -->|Local API find / findGlobal| Payload[Payload CMS Local API]
    Payload -->|PostgreSQL Adapter| Postgres[(PostgreSQL / Neon DB)]

    AdminUser[CMS Editor / Admin] -->|Payload Admin Panel| AdminUI[app/(admin)/admin]
    AdminUI -->|afterChange / afterDelete Hooks| CacheHooks[components/payload/access/collection-policies.ts]
    CacheHooks -->|revalidateResource| Revalidate[lib/cms/revalidate.ts]
    Revalidate -->|revalidateTag max| NextCache
```

## State, Cache & Invalidation

1. **Repositories as Single Source of Truth**: All public reads flow through `lib/repositories/*.repository.ts`.
2. **Tag-Based Invalidation**: Reads are wrapped with `withCache(..., [cacheTags])`. CMS changes trigger `revalidateResource(resourceSlug, docSlug)`, which invalidates specific tags via Next.js `revalidateTag(tag, "max")`.
3. **Error Boundaries**: If the database is unreachable, repositories throw `ContentUnavailableError` (from `lib/errors.ts`), caught by `app/(public)/error.tsx` rather than caching false 404s.

