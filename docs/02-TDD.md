# TerraLearn Technical Design Document (TDD)

## 1. Architecture Decision
Use a **content CMS + web application** architecture rather than forcing the CMS to become the learning platform.

Conceptually:

Browser → TerraLearn Web → CMS/API
                    ↘ Application API → Database
                    ↘ Media CDN
                    ↘ Email provider
                    ↘ Payment provider (future)
                    ↘ Analytics

The exact framework/CMS vendor is intentionally implementation-selectable. The architecture must preserve a clean boundary between editorial content and application data.

## 2. Recommended Web Stack
- Web: Next.js with TypeScript.
- UI: Tailwind CSS and accessible component primitives.
- Database: PostgreSQL.
- ORM: Prisma or equivalent typed ORM.
- CMS: Headless CMS or WordPress with an API, selected based on editor experience and hosting budget.
- Media: YouTube/Vimeo/Cloudinary/CDN rather than serving large videos from application storage.
- Email: transactional/newsletter provider with API.
- Analytics: privacy-conscious analytics platform plus event instrumentation.
- Deployment: CDN/managed hosting for web; managed PostgreSQL; object/media CDN.
- Validation: Zod or equivalent.
- Testing: unit/integration tests plus Playwright-style end-to-end tests.

## 3. Logical Components
### Web application
Responsibilities:
- Routing
- Server rendering/static generation
- SEO
- UI
- Form endpoints/actions
- Content querying
- Authentication when future learning features are introduced

### CMS
Responsibilities:
- Editorial pages
- Stories/videos
- Topics
- Team
- Featured content
- SEO fields
- Publication workflow

### Application database
Responsibilities:
- Users
- Roles
- Schools
- enrollments
- progress
- waitlist/subscribers
- inquiries
- audit events
- payments in future

## 4. API Boundaries
Public:
- GET published content
- GET content by slug
- GET topics
- POST newsletter subscription
- POST waitlist entry
- POST organization inquiry

Protected:
- Admin content management if not delegated entirely to CMS.
- Future student/school APIs.
- Future payments and enrollment APIs.

## 5. Security
- Server-side validation for every mutation.
- Rate-limit public forms.
- Sanitize rich text rendered from CMS.
- Use HTTP-only secure cookies for authentication.
- CSRF protection where applicable.
- Principle of least privilege for admin operations.
- Never expose secret provider keys to the browser.
- Verify payment webhooks cryptographically when payments are introduced.
- Keep an audit trail for privileged changes.

## 6. Performance
- Prefer static/ISR rendering for public content.
- Cache published CMS responses.
- Optimize thumbnails and responsive images.
- Lazy-load below-the-fold media.
- Do not autoplay heavy video on mobile.
- Keep client JavaScript limited to interactive components.

## 7. Accessibility
- Semantic landmarks.
- Logical heading hierarchy.
- Keyboard-accessible controls.
- Focus management for dialogs.
- Captions/transcripts.
- Alt text.
- Respect reduced-motion preferences.
- Never use color alone to communicate meaning.

## 8. Observability
Track:
- Request errors
- Form failures
- CMS/API latency
- 404s
- Web vitals
- Content/video engagement
- Conversion events

## 9. Deployment Environments
- Local development
- Preview/staging
- Production

Environment secrets must never be committed. Production migrations require review and rollback consideration.
