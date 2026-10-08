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
/about
/impact
/schools-partners
/get-involved
/contact
/courses
```

## 4. Home
Hero; featured/intro video; featured content; topic discovery; Why TerraLearn; programs/courses Coming Soon; Schools & Partners; newsletter CTA; footer. Sections are CMS-editable but developer-defined.

## 5. Explore
Central educational media library. Search/filter by type, topic and age range where appropriate. Initial types: All, Videos, Articles. Cards show thumbnail, title, excerpt, topic, age and video duration where relevant.

## 6. Content
Central `Content` model supports `VIDEO` and `ARTICLE`. Articles can have formats `EXPLAINER`, `HOW_TO`, `GUIDE`, `STORY`, `NEWS`. A How-To is a format, not a separate system.

Video detail: Mux playback, title, description, metadata, captions, transcript, related content, SEO/share metadata.

Article detail: cover, title, author/date, BlockNote body, related content, SEO/share metadata.

## 7. Editorial independence
Permanent website information is a `Page`; recurring editorial material is `Content`. Developers build templates and section types once; staff manage copy, media, content references, CTA fields and SEO through the CMS.

## 8. CMS roles
**ADMIN:** full access, users/settings/audit/publishing. **EDITOR:** content, topics, pages, programs, media, video/article management and publishing in V1. `TeamMember` is a public profile, not a system role.

## 9. Workflow
`DRAFT → READY_FOR_REVIEW → PUBLISHED`; review can send to `CHANGES_REQUESTED → DRAFT`; published content can become `ARCHIVED`. Save Draft never publishes. Publishing requires authorization and revalidation.

## 10. Video
Mux is the video system of record. Browser uploads directly to Mux through a short-lived direct-upload URL created by the server. Mux webhooks update processing state.

## 11. Files
R2 is for images/documents: team photos, covers, page media, OG images, reports, brochures and resources. Do not duplicate primary videos into R2.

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
