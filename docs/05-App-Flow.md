# TerraLearn V1 — Application Flow

## Public Navigation & Pages
- Public header: Explore, About, Impact, Schools & Partners, Courses, plus 'Get involved' CTA to `/get-involved`. No public sign-in links; staff login at `/login` via footer.
- **Home (`/`)**: Hero → active Announcements strip (query-time date filter) → featured video slot → topic video rows → Why TerraLearn → CTA.
- **Explore (`/explore`)**: Displays all published videos grouped by topic chips and grid. Clicking a video initiates soft navigation to modal lightbox (`@modal/(.)explore/[slug]`), updating the URL; Back or Escape closes the modal.
- **Topic Pages (`/topics/[slug]`)**: Dedicated topic page listing published videos ordered by `ContentTopic.sortOrder` as thumbnail cards. Clicking a video opens the modal player.
- **Video Detail (`/explore/[slug]`)**: Full permanent page for direct visits, external sharing, and SEO. Renders player (click-to-load facade for YouTube, Mux player for Mux), description, metadata, topics, and related videos.
- **Courses & Events (`/courses`)**: Tabs for Events (Upcoming / Past computed by date), Campaigns, and Courses (Coming Soon + waitlist). External registration buttons link to third-party event platforms.

## CMS Login
`Login → session → server-side role check → ADMIN/EDITOR CMS`. Unauthorized mutations fail server-side.

## Video Library CMS
All videos live in the single video library (`Content` with `type = VIDEO`).
1. **YouTube link**:
   `Paste URL → validate regex & parse ID → fetch oEmbed metadata (title/author) → duplicate check → save draft Content & ExternalVideo → fetch & upload thumbnail to R2 Media → edit metadata & topics → preview → publish → revalidate`.
2. **Mux upload**:
   `New Video → save draft Content → request short-lived Mux Direct Upload URL → browser uploads to Mux → Mux webhook (verify signature & idempotency) → status READY → captions/transcript → preview → publish → revalidate`.

## Topic Management
`New/Edit Topic → name, slug, description, cover image → assign videos via VideoPicker → drag-and-drop / keyboard reordering (sortOrder) → save`.

## Courses, Events & Announcements
`New/Edit Program → type (EVENT / CAMPAIGN / ANNOUNCEMENT / COURSE) → flyer image via Media picker → startsAt / endsAt validation → external register link (https) → publish → revalidate`.
Announcements auto-display under the home hero during active window (`startsAt <= now <= endsAt`).

## Article Flow (Phase 8)
`New Article → metadata → BlockNote editor (custom VideoPicker and Media image blocks) → topics/author → SEO → preview → publish → revalidate`.

## Newsletter & Contact
- **Newsletter**: `email → validate → rate limit → normalize → duplicate check → Subscriber → Resend notification → success`.
- **Contact/Inquiry**: `form → validate → spam/rate limit → Inquiry stored → Resend notification → confirmation`.

## Media Upload
`Drag & drop → client MIME & size check → authorized upload to Cloudflare R2 → extract dimensions → require alt text → save Media record → available in VideoPicker/cover picker`.

## Common States
Every operation must support loading, empty, validation-error, authorization-error, provider-failure, retry, and success states.
