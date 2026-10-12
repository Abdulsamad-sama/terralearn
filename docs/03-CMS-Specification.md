# TerraLearn V1 — Custom CMS Specification

## Sidebar
Grouped navigation. The sidebar is rendered from one typed config (`src/config/admin-nav.ts`).

```text
Dashboard                 /admin

CONTENT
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
*Note: "Content" is kept in route/config for later but hidden from the sidebar while only videos exist; Videos is the direct entry point. "Articles" will be added in Phase 8.*

| Item | Backed by | ADMIN | EDITOR |
|---|---|:-:|:-:|
| Dashboard | Aggregates (role-filtered cards) | Yes | Yes (content cards only) |
| Videos | `Content` (type = VIDEO) + `MuxVideo` / `ExternalVideo` | Yes | Yes |
| Topics | `Topic` + `ContentTopic` | Yes | Yes |
| Courses & Events | `Program` (Events, Campaigns, Announcements, Courses) | Yes | Yes |
| Pages | `Page` (fixed home slots + approved sections) | Yes | Yes |
| Media | `Media` (R2, images/docs only) | Yes | Yes |
| Team | `TeamMember` | Yes | Yes |
| Subscribers | `Subscriber` | Yes | No |
| Inquiries | `Inquiry` | Yes | No |
| Users | `User` | Yes | No |
| Audit Logs | `AuditLog` | Yes | No |
| Settings | Operational settings | Yes | No |
| CMS Guide | Static in-app help | Yes | Yes |

## Videos Flow (`/admin/videos`)
A video is an item in a single video library (`Content` with `type = VIDEO`). Everything else references library videos by ID.

### New Video (`/admin/videos/new`)
Two tabs (shadcn Tabs): **Paste link** and **Upload file**.
1. **Paste link (YouTube)**:
   - Single URL input supporting watch, youtu.be, shorts, embed, or live URLs.
   - On paste/blur: validates regex and parses 11-char ID and `isShort`.
   - Calls server-side oEmbed (`https://www.youtube.com/oembed?url=...`) to preview title and author (rejects private/deleted/unembeddable videos with clear error).
   - Shows preview card: thumbnail, title (editable), and "Short" badge if applicable.
   - Duplicate detection: checks `[provider, providerVideoId]` uniqueness and links to existing item if duplicate.
   - Save action: downloads thumbnail (`maxresdefault.jpg` falling back to `hqdefault.jpg`), uploads to R2 as `Media` (IMAGE, alt text = title), creates `Content` (type VIDEO, status DRAFT, coverMediaId) and `ExternalVideo`, then redirects to the video editor.
2. **Upload file (Mux direct upload)**:
   - Creates DRAFT `Content` record first.
   - Requests short-lived Mux direct-upload URL and creates associated `MuxVideo` referencing `contentId`.
   - Browser uploads directly to Mux; Mux webhooks update processing state to `READY`.
   - Duration is read-only from Mux. No manual video URL or duration input fields.

### Video Editor (`/admin/videos/[id]`)
- Fields: Title, description, topics (multi-select with inline topic creation), cover override (Media picker), age range, SEO metadata.
- Mux videos: transcript/captions configuration.
- Preview: uses the identical production video player (click-to-load facade for YouTube; Mux player for Mux).
- Workflow: DRAFT → READY_FOR_REVIEW → PUBLISHED (enforces exactly one valid video source).
- Deletion: blocked if video is referenced in home slots, topic rows, or article blocks. Shows references; recommends Archive instead.

### Video List
- Displays thumbnail, title, source badge (`Mux` / `YouTube` / `Short`), status badge, assigned topics, updated date.
- Search by title; filters for source, topic, and status.

### `VideoPicker` Component
- Reusable modal dialog with search, topic filtering, and thumbnail cards.
- Used in Home page slots, Topic video assignment, and BlockNote article blocks.
- Returns `contentId`. Warns if selected video is not currently published.

## Topics & Ordering (`/admin/topics`)
- Topic editor: name, slug, description, cover image (Media picker; optional, falls back to first video cover on public site).
- **Videos in this topic**:
  - Add videos via `VideoPicker`.
  - Remove video association.
  - **Drag-and-drop reorder** adjusting `ContentTopic.sortOrder`, with keyboard-accessible up/down controls.
  - Adding/removing videos from topic editor or video editor modifies the same `ContentTopic` join table.
  - Deleting a topic never deletes videos.

## Courses & Events (`/admin/programs`)
- Tabbed interface: **Events | Campaigns | Announcements | Courses**.
- Types: `EVENT`, `CAMPAIGN`, `ANNOUNCEMENT`, `COURSE`.
- Form:
  - Type, title, description, flyer image (Media picker with alt text validation).
  - `startsAt` and `endsAt` dates (stored in UTC, displayed in `Africa/Lagos`).
  - Validation: `endsAt >= startsAt`.
  - External registration: `ctaUrl` (`https` only) + `ctaLabel` (e.g. "Register on Eventbrite").
  - Published toggle.
- Courses tab: coming-soon announcements with waitlist CTA only. No prices, no payments, no enrollment.

## Page Editor (`/admin/pages`)
No free-form page builder. The Home page has fixed slots filled from the CMS:
1. Hero: headline, subtext, primary CTA.
2. Announcements: on/off toggle (automatically queries active announcements by date).
3. Featured video: single video selected via `VideoPicker` (`FEATURED_VIDEO { contentId }`).
4. Video rows by topic: `VIDEO_ROW { topicId | contentIds[] }`.
5. Why TerraLearn / Partners / Newsletter CTA.

Slots can be reordered by drag-and-drop. Other pages (About, Impact, Terms, Privacy) use approved text/media section schemas.

## Media Library (`/admin/media`)
- **Scope**: Images and documents only (flyers, event photos, covers, article images, PDFs). **Videos are never stored in Media.**
- Upload: drag-and-drop with client + server validation (images max 5MB, documents max 10MB). Stored in Cloudflare R2 under non-guessable keys.
- **Alt text required** for images before they can be inserted or linked.
- Deletion is blocked if referenced anywhere in the system (content cover, flyer, topic cover, article block).
- All uploads and deletions are recorded in `AuditLog`.

## Navigation Implementation
- **Single configuration**: `src/config/admin-nav.ts` defines all navigation items, icons, paths, and allowed roles.
- **Server-side enforcement**: every admin page route, server action, and API route verifies permissions with `requireRole(...)`.
- **Accessibility**: semantic `<nav>`, `aria-current="page"`, visible focus ring, and text labels.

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

## Team
Manage name, public title, bio, photo, social link, order, published state and optional linked CMS user.

## Subscribers/Inquiries
Admin can search/filter/manage status. Editors should not receive subscriber access unless explicitly required.

## Preview
Unpublished preview must require authorization, not be indexable and use the real production visual template.

## Permission matrix
| Area | ADMIN | EDITOR |
|---|---:|---:|
| Content (hidden in sidebar) | Full | Full |
| Videos | Yes | Yes |
| Topics | Yes | Yes |
| Pages | Yes | Yes |
| Programs (Courses & Events) | Yes | Yes |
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
- **Video**: title, slug, description, topic, cover image (Media), and **exactly one** valid video source: either `muxVideo` (status = `READY`) OR `externalVideo` (provider = `YOUTUBE`). Enforced via Zod publish schema and `assertVideoSource`.
- **Article**: title, slug, excerpt, body (BlockNote JSON), author, cover, and topic.
- In both cases, validation rejects publish if required fields or sources are missing.
