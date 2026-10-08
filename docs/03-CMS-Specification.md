# TerraLearn V1 — Custom CMS Specification

## Sidebar
Grouped navigation. The sidebar is rendered from one typed config (see "Navigation implementation").

```text
Dashboard                 /admin

CONTENT
  Content                 /admin/content
  Videos                  /admin/videos
  Topics                  /admin/topics
  Courses & Events        /admin/programs
  Pages                   /admin/pages
  Media                   /admin/media

ORGANIZATION
  Team                    /admin/team
  Subscribers             /admin/subscribers
  Inquiries               /admin/inquiries

SYSTEM
  Users                   /admin/users
  Audit Logs              /admin/audit-logs
  Settings                /admin/settings
  CMS Guide               /admin/guide
```

| Item | Backed by | ADMIN | EDITOR |
|---|---|:-:|:-:|
| Dashboard | Aggregates (role-filtered cards) | Yes | Yes (content cards only) |
| Content | `Content` (VIDEO + ARTICLE) | Yes | Yes |
| Videos | `Content` where type = VIDEO, plus `MuxVideo` status | Yes | Yes |
| Topics | `Topic` | Yes | Yes |
| Courses & Events | `Program` (coming-soon records only) | Yes | Yes |
| Pages | `Page` (approved sections) | Yes | Yes |
| Media | `Media` (R2, non-video) | Yes | Yes |
| Team | `TeamMember` | Yes | Yes |
| Subscribers | `Subscriber` | Yes | No |
| Inquiries | `Inquiry` | Yes | No |
| Users | `User` | Yes | No |
| Audit Logs | `AuditLog` | Yes | No |
| Settings | Operational settings | Yes | No |
| CMS Guide | Static in-app help | Yes | Yes |

**Content:** one list for all content. Type (All / Videos / Articles) and status (All / Draft / Ready for Review / Changes Requested / Published / Archived) are filters, not sidebar items. Videos and Articles are filtered views of central Content, not separate publishing engines.

**Videos:** a shortcut to Content pre-filtered to `type = VIDEO`, with a Mux status column (Uploading, Processing, Ready, Failed) and the "New Video" direct-upload flow. Same record, same Draft -> Review -> Publish workflow as articles. Articles have no separate sidebar item; use the Content list's type filter and "New Article".

**Courses & Events:** the label for `Program` records at `/admin/programs`. Records are coming-soon announcements only: title, description, audience, image, launch/date text and waitlist CTA. An "event" in V1 is an announcement with a waitlist or interest CTA. No registration, ticketing, calendar sync, attendance or payment. Do not add an Event model in V1. If courses and events later need different fields, add a `kind` field to `Program` by migration.

**Media:** the media library for browsing, editing alt text, reuse and deletion. It is also opened as a picker from content and page editors.

## Navigation implementation
- **One config.** `src/config/admin-nav.ts` defines every item: `label`, `href`, `icon`, `group`, `roles: UserRole[]`. The sidebar, mobile drawer, breadcrumbs, page titles and route guards all read this config. Do not hard-code links anywhere else.
- **Hiding is cosmetic; the server decides.** The sidebar only shows items whose `roles` include the user's role, but every `/admin/*` route, server action and API handler also enforces the role with `requireRole(...)`. A direct URL to a hidden page returns a clear "not authorized" state, not an empty page.
- **Adding an admin page** requires all of: the route, a nav config entry, a row in the permission matrix, a server-side guard, and loading/empty/error states.
- **Behaviour:** active item highlighted by route prefix (`/admin/content/123` keeps Content active); group headings are static labels; the sidebar scrolls independently of the page; on small screens it becomes a drawer.
- **Accessibility:** `<nav aria-label="CMS">`, `aria-current="page"` on the active link, visible focus, icons never the only label.
- **Styling:** tokens and shared primitives only (see 08-AGENTS-V1).

## Dashboard
Route `/admin`. Greets the user by name. Cards are filtered by role: EDITOR sees content and video cards only.

| Card | Metrics | ADMIN | EDITOR |
|---|---|:-:|:-:|
| Content | Published, Drafts, In Review (also surface Changes Requested) | Yes | Yes |
| Videos | Processing, Ready, Failed (failures must be visible, with a link to the item) | Yes | Yes |
| Audience | Subscribers | Yes | No |
| Inquiries | Pending, Responded | Yes | No |

**Recent Activity:** a short feed of important mutations (publish, review requests, uploads, status changes) with "View all" linking to Audit Logs. Logins and system events appear in Audit Logs only, not in this feed. For EDITOR the feed is limited to content activity, or hidden. Also show recently edited content so editors can resume work.

## Users (ADMIN only)
List users with name, email, role, status and last login. ADMIN can provision a CMS user, change role (ADMIN/EDITOR) and deactivate. Rules: a user cannot remove or deactivate their own access, and the last ADMIN cannot be demoted or deactivated. There is no public registration and no default role. Every change is audited.

## Audit Logs (ADMIN only)
Read-only, paginated, newest first. Never editable or deletable from the UI. Each row shows actor name, action, entity type, a human-readable entity label (content title, user email, page title) that links to the item when it still exists, and timestamp. Raw IDs are secondary detail, never the main label. Filters: actor, entity type, action, date range. Action names follow `entity.verb` (for example `content.published`, `user.login`, `user.welcome_email_sent`). Retention period is defined in 10-Data-and-Content-Governance.

## CMS Guide (all roles)
A static in-app help page at `/admin/guide`. Content is written in the repo (Markdown/MDX), not stored in the database and not editable in the CMS in V1. Covers: Draft -> Review -> Publish workflow, publishing checklist, video upload and processing, media and alt text, page sections, accessibility requirements. Update it when workflows change.

## Settings (ADMIN only)
Operational settings only. No feature flags for deferred V1 scope.

## Content editor
Common: type, title, slug, excerpt, description, cover, topic, age range, author, featured, SEO. Video: Mux asset, captions, transcript. Article: format + BlockNote JSON body.

## Block editor
Use BlockNote core. Store structured JSON in PostgreSQL. Media is managed separately through TerraLearn Media.

## Page editor
Approved sections can include `HERO`, `FEATURED_VIDEO`, `FEATURED_CONTENT`, `TOPIC_GRID`, `TEXT_MEDIA`, `WHY_TERRALEARN`, `COMING_SOON`, `SCHOOLS_PARTNERS`, `NEWSLETTER_CTA`, `CTA`. The catalog is controlled by engineering. CMS users cannot inject arbitrary JS/HTML.

## Media
Media picker supports upload/select, alt text, metadata and reuse. R2 stores non-video files. Video picker displays Mux readiness, thumbnail and duration.

## Courses & Events (Programs)
Programs are coming-soon records only. Manage title, description, audience, image, launch text and waitlist CTA. No enrollment/payment.

## Team
Manage name, public title, bio, photo, social link, order, published state and optional linked CMS user.

## Subscribers/Inquiries
Admin can search/filter/manage status. Editors should not receive subscriber access unless explicitly required.

## Preview
Unpublished preview must require authorization, not be indexable and use the real production visual template.

## Permission matrix
| Area | ADMIN | EDITOR |
|---|---:|---:|
| Content | Full | Full |
| Topics | Yes | Yes |
| Pages | Yes | Yes |
| Programs (Courses & Events) | Yes | Yes |
| Videos | Yes | Yes |
| Team | Yes | Yes |
| Media | Yes | Yes |
| Publish | Yes | Yes in V1 |
| Subscribers | Yes | No |
| Inquiries | Yes | No |
| Settings | Yes | No |
| User management | Yes | No |
| Audit Logs | Yes | No |
| CMS Guide | Yes | Yes |
| Dashboard | Yes | Yes (role-filtered cards) |

## Publish validation
Video: title, slug, description, video, topic, cover/thumbnail and required accessibility fields. Article: title, slug, excerpt, body, author, cover and topic. Exact validation can be adjusted by content type.
