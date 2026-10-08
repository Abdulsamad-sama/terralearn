# TerraLearn V1 — Application Flow

## Public
`Home → Explore → Content → Related Content`; secondary routes are About, Impact, Schools & Partners, Get Involved, Contact and Courses. Courses shows future programs + waitlist, not enrollment.

## CMS login
`Login → session → server-side role check → ADMIN/EDITOR CMS`. Unauthorized mutations must fail even when API routes are called directly.

## Article
`New Article → metadata → BlockNote → cover/topic/author/age/format → SEO → Save Draft → Preview → Submit Review → Publish → revalidate → Explore`.

## Video
`New Video → metadata → request Mux URL → browser direct upload → Mux processing → webhook → ready → captions/transcript → review → publish`.

## Page
`Page → edit approved sections → preview → draft → review → publish → revalidate`.

## Newsletter
`email → validate → rate limit → normalize → duplicate check → Subscriber → optional confirmation → success`.

## Contact
`form → validate → spam/rate limit → Inquiry → internal notification → confirmation`.

## Mux webhook
`POST → verify signature → identify event → idempotency check → update MuxVideo → log/audit → 2xx`.

## R2
`CMS → authorized upload → R2 → Media metadata in DB → reusable picker`.

## Common states
Every important operation needs loading, empty, validation-error, authorization-error, provider-failure, retry and success states.
