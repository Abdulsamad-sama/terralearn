# TerraLearn V1 — Environment & Integrations

## Domains
Local `http://localhost:3000`; Staging `https://staging.terralearn.org`; Production `https://terralearn.org`.

## Cloudflare
DNS, WAF and edge/security. Not video storage.

## Vercel
Hosts Next.js. Use Preview, Staging and Production environments with separate credentials.

## PostgreSQL
Separate local/staging/prod DBs. Prisma access. Define backup/restore before production.

## Mux
Video storage, encoding, adaptive streaming, playback, thumbnails and VOD analytics. Recommended permissions: Video Read+Write; Data Read only; Robots/System off unless specifically needed.

## R2
Images, documents, team photos, article/page covers, OG images, reports, brochures and downloadable resources. Not primary video.

## Resend
Transactional email. Suggested identities: `applications@apply.terralearn.org`, `noreply@notify.terralearn.org`, `hello@terralearn.org`. `RESEND_API_KEY` is server-only.

## PostHog
Analytics for meaningful events. `NEXT_PUBLIC_POSTHOG_KEY` may be public as intended by PostHog; private keys remain server-side. Avoid unnecessary personal data.

## Paystack
Deferred. No payment models/webhooks in V1.

## Google Drive
Current source videos may live in Drive. V1 process is manual: source video → CMS Mux upload → processing → publish. No automatic ingestion.

## Social
Facebook, Instagram, TikTok, YouTube and LinkedIn links may be displayed/managed. V1 does not scrape or automatically import/repost social content.

## Secrets
Database, Mux, R2, Resend, auth and webhook secrets must never be exposed to the client or stored as `NEXT_PUBLIC_*`.
