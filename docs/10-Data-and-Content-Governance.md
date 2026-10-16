# TerraLearn V1 — Data, Content & Governance

## Source of truth
Published website content is managed by TerraLearn CMS. Google Drive/social accounts are external source locations, not publishing systems.

## Public vs internal
Public: published content, public team profiles, public programs/topics, public contact info. Internal: CMS users/roles, unpublished content, subscribers, inquiries, audit logs, provider IDs/secrets and operational settings.

## Editorial checklist
Before publication: accurate title, useful description, topic, age suitability, cover, author where applicable, captions/transcript for video, SEO metadata, links and alt text.

## Accessibility content rules
Logical headings, meaningful alt text, captions, transcripts, descriptive links, no important text conveyed only through images.

## Third-party embeds & Privacy Facade
- **YouTube embeds**:
  - Must use `https://www.youtube-nocookie.com/embed/{id}?autoplay=1&rel=0&playsinline=1`.
  - **Click-to-load facade required**: Cover image + play button rendered natively. No iframe or scripts from YouTube may be loaded until the visitor explicitly clicks play.
  - **Local thumbnail storage**: Video thumbnails from YouTube are fetched server-side during ingestion and stored in Cloudflare R2 as `Media` assets. The public website makes **zero** network requests to YouTube or Google domains prior to user-initiated playback.
- **CSP**: Restrict `frame-src` strictly to `https://www.youtube-nocookie.com`.

## External links & Registration governance
- Events, campaigns, and announcements may provide external registration links (`ctaUrl`).
- URLs must be `https://` only.
- Links must open safely in a new tab (`target="_blank"`, `rel="noopener noreferrer"`) with an explicit external indication.
- TerraLearn V1 does not collect, store, or process attendee or registrant personal data via these external links. Any future direct data collection requires explicit youth data privacy and legal review.

## Youth/privacy
Because the primary audience includes children/teens, minimize personal-data collection. V1 does not create child/student accounts. Avoid sensitive public-form collection. Minimize analytics data. Future accounts/learning features require dedicated privacy/legal review.

## Subscriber data
Collect only email, source, subscription status and timestamps unless a later requirement justifies more.

## Inquiry data
Name, email, organization where relevant, category and message. Avoid sensitive data.

## Retention
Define operational retention periods for inquiries, subscribers, audit logs and webhook/log records before production.

## Permissions
Keep V1 roles simple: ADMIN and EDITOR. Do not add complex approval chains without a real operational requirement.

## Future expansion
V2 learning/school/payment features must be designed as a deliberate phase, not silently appended to V1.
