# TerraLearn V1 — Product Requirements Document

## 1. Problem and goal
TerraLearn bridges environmental and developmental education gaps with storytelling. V1 makes TerraLearn's educational media discoverable, accessible and professionally publishable without developer involvement.

## 2. Personas
- **Young person:** Watch/read → explore related content → return.
- **Parent/teacher:** Explore → understand TerraLearn → contact/inquire.
- **School:** Discover → Schools & Partners → inquiry.
- **Donor/partner:** Mission → Impact → evidence/content → Get Involved/contact.
- **CMS editor:** Login → create/edit → media → review → publish.

## 3. Public IA
```text
/
/explore
/explore/[slug]
/topics/[slug]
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
Note: `/events` is NOT added as a standalone top-level route; events, campaigns, and announcements live on `/courses` tabs (`?tab=events`).

## 4. Home
Hero; announcements strip directly below hero (published announcements active by date); featured video slot; content discovery and topic video rows; Why TerraLearn; programs/courses Coming Soon; Schools & Partners; newsletter CTA; footer. Home page has fixed slots filled from the CMS; no free-form page builder.

## 5. Explore
Central educational media library. Search/filter by type, topic, and age range where appropriate. Grouped by topic on `/explore`. Clicking a video opens a modal player (lightbox) via route interception, while `/explore/[slug]` provides the full permanent page for SEO and direct links. Individual topic pages at `/topics/[slug]` display videos ordered by topic sequence.

## 6. Content & Video Library
A video is an item in a single video library (`Content` with `type = VIDEO`). It has a title, thumbnail, topics, and a source:
1. **Mux direct upload**
2. **External link** (YouTube; Shorts supported)

Everything else (home page slots, explore, topic pages, articles) REFERENCES library videos by id (`contentId`). Never hard-code a video or paste a video URL into a page.
Articles have formats `EXPLAINER`, `HOW_TO`, `GUIDE`, `STORY`, `NEWS` authored with BlockNote, with custom blocks referencing library videos and Media images.

Video detail: Mux playback or YouTube click-to-load facade, title, description, metadata, captions/transcript (Mux), related content, SEO/share metadata.
Article detail: cover, title, author/date, BlockNote body, related content, SEO/share metadata.

## 7. Editorial independence & Programs
Permanent website information is a `Page`; recurring editorial material is `Content`. Developers build templates and section types once; staff manage copy, media, content references, CTA fields and SEO through the CMS.
Events, campaigns, and announcements are time-sensitive `Program` records with flyer images and optional external registration links (`https` only). Courses remain coming-soon waitlist records. No registration or attendee management in V1.

## 8. CMS roles
**ADMIN:** full access, users/settings/audit/publishing. **EDITOR:** content, topics, pages, programs, media, video/article management and publishing in V1. `TeamMember` is a public profile, not a system role.

## 9. Workflow
`DRAFT → READY_FOR_REVIEW → PUBLISHED`; review can send to `CHANGES_REQUESTED → DRAFT`; published content can become `ARCHIVED`. Save Draft never publishes. Publishing requires authorization and revalidation.

## 10. Video
A video is an item in a single video library (`Content` with `type = VIDEO`). It supports two sources:
1. **Mux direct upload**: Direct browser upload via short-lived Mux Direct Upload URLs; webhooks update processing state; duration is read-only from Mux; supports captions and transcripts.
2. **External link (YouTube)**: Admin pastes any standard YouTube URL (watch, youtu.be, shorts, embed, live). Validated and parsed server-side. oEmbed fetches title/author; thumbnail is fetched and saved to R2 as Media so no requests to YouTube occur until playback. Shorts display vertical 9:16 aspect ratio.

Click-to-load facade is used on the public site to prevent tracking before user interaction.

## 11. Files & Media
Cloudflare R2 is for images and documents only: flyers, event photos, covers, article images, OG images, reports, brochures, and downloadable resources. Videos are NEVER stored in Media. Alt text is mandatory for images before use.

## 12. Communication
Newsletter: validation, duplicate handling, rate limiting, subscriber storage, Resend. Contact: validation, rate limiting/spam controls, Inquiry storage and email notification.

## 13. Accessibility
Semantic HTML, keyboard access, visible focus, labels/errors, contrast, captions, transcripts, alt text, screen-reader support and responsive design.

## 14. SEO
Per-page/content title and description, canonical, OG/social metadata, sitemap, robots and indexability rules. Draft/archived content must not be publicly indexable.

## 15. Analytics
PostHog events: `content_created`, `content_published`, `video_started`, `video_completed`, `newsletter_signup`, `contact_submitted`.

## 16. Acceptance
Public pages work responsively; CMS can create/edit/publish articles and videos; Mux direct upload/webhooks work; structured pages are editable; media is reusable; subscribers/inquiries are stored; captions/transcripts work; SEO/accessibility/analytics/security are implemented; no deferred LMS/school functionality is present.
