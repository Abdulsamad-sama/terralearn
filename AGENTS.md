# TerraLearn — AGENTS.md

## Purpose

This is the authoritative engineering and AI-coding-agent guide for TerraLearn.

TerraLearn is an environmental education and storytelling platform operating from Nigeria, initially serving young people aged 5–17 while also supporting parents, teachers, schools, NGOs, government organizations, donors, and partners.

The product should feel warm, youthful, visual, African-contextual, accessible, and credible without becoming corporate or childish.

## 1. Core Engineering Principles

1. Prefer simple, maintainable solutions over unnecessary abstraction.
2. Reuse existing project patterns before introducing new patterns.
3. Keep the public website/content experience separate from learning-platform concerns.
4. Keep business logic out of presentation components.
5. Validate untrusted data at system boundaries.
6. Treat accessibility, security, SEO, and performance as requirements.
7. Build for future growth without prematurely building enterprise complexity.
8. Do not add dependencies when existing code or platform capabilities solve the problem.
9. Make changes small, focused, and reversible.
10. Never silently change product requirements.

## 2. Architecture

TerraLearn consists conceptually of:

- Public website
- CMS/content layer
- Learning application
- Authentication/authorization
- PostgreSQL database
- Media/CDN delivery
- Email/community infrastructure
- Future payment infrastructure
- Analytics/observability

CMS-managed content includes pages, stories, videos, topics, team members, featured content, and program/course marketing content.

Transactional application data includes users, roles, schools, enrollments, progress, access codes, payments, and audit records.

Do not force transactional logic into the CMS merely because the CMS supports custom fields.

Use clear layers:

- UI/presentation
- Feature/application logic
- Server/API logic
- Data access
- External integrations

## 3. Technology Standards

The project documentation recommends:

- Next.js
- TypeScript
- Tailwind CSS
- PostgreSQL
- Prisma or equivalent ORM
- Headless CMS or WordPress API
- External/CDN video hosting
- Email provider
- Privacy-conscious analytics
- Zod or equivalent validation
- Unit/integration/E2E testing

If implementation choices change, update the TDD rather than silently creating a second architecture.

## 4. TypeScript

- Use TypeScript throughout.
- Avoid `any`.
- Prefer `unknown` followed by validation/narrowing for genuinely unknown data.
- Avoid unnecessary type assertions.
- Prefer discriminated unions for domain states.
- Keep shared types genuinely shared; do not duplicate domain types.
- Use descriptive names.

Example:

```ts
type EnrollmentStatus =
  | "PENDING"
  | "ACTIVE"
  | "COMPLETED"
  | "CANCELLED";
```

## 5. Naming

Files should describe responsibility:

```text
content-card.tsx
newsletter-form.tsx
course-service.ts
content.repository.ts
```

Components use PascalCase:

```text
ContentCard
NewsletterForm
CourseHero
```

Functions and variables use camelCase:

```ts
getPublishedContent()
createEnrollment()
isAuthenticated
```

Use `UPPER_SNAKE_CASE` only for true constants.

Use one consistent database naming convention.

## 6. Next.js

### Server/client components

Prefer Server Components by default.

Use `"use client"` only when browser APIs, React state/effects, event handlers, or client-only libraries require it.

Do not turn an entire page into a Client Component because one child needs interactivity. Keep client behavior as close as possible to the interactive component.

### Data

- Fetch public data server-side when appropriate.
- Cache/revalidate published content where useful.
- Never expose private server data to clients.
- Never put secrets in client code.

### URLs

Prefer meaningful URLs such as:

```text
/explore
/explore/[slug]
/courses
/about
/impact
/schools
/contact
```

## 7. Components

Components should have one clear responsibility.

Prefer:

```text
CourseCard
CourseGrid
CourseFilters
```

over one component containing an entire page.

Keep props minimal and typed. Do not pass full database records when a smaller view model is sufficient.

Do not create abstractions until there is a real repeated pattern.

Avoid vague abstractions such as `UniversalCard`, `UniversalThing`, or `helper.ts` unless their purpose is genuinely broad and clear.

## 8. UI and Styling

TerraLearn's visual direction is:

- Warm
- Youthful
- Curious
- Optimistic
- African-contextual
- Editorial
- Credible
- Action-oriented
- Media-rich

Avoid:

- Corporate/boring NGO styling
- Excessively childish UI
- Excessive gradients
- Excessive animation
- Generic stock-photo-heavy layouts
- Dashboard-style public pages
- Huge text blocks
- Overcrowded navigation

Use existing design tokens and Tailwind utilities. Do not invent arbitrary values when an established token exists.

Design mobile-first and support approximately:

- 360–390px mobile
- 768px tablet
- 1024px desktop
- 1440px large desktop

## 9. Accessibility

Accessibility is mandatory.

Every feature must consider:

- Keyboard navigation
- Visible focus states
- Semantic HTML
- Screen-reader labels
- Color contrast
- Accessible form errors
- Captions
- Transcripts where required
- Reduced-motion preferences
- Logical heading hierarchy

Never use color alone to communicate meaning.

Provide meaningful alt text for informative images and avoid unnecessary alt text for decorative images.

## 10. Content and Media

TerraLearn is a storytelling platform, so content quality is part of the product.

Video should support:

- Captions
- Transcripts where required
- Poster/thumbnail images
- Efficient loading
- CDN/external hosting

Content models should be able to represent appropriate metadata such as title, slug, description, thumbnail, video URL/provider, transcript, topic, age range, duration, publication status, and publication date.

Do not hard-code editorial content that should be CMS-managed.

## 11. CMS

The founder should be able to manage normal editorial content without a developer.

CMS content may include:

- Pages
- Stories
- Videos
- Topics
- Team members
- Featured content
- Program/course marketing content

Do not store secrets, authorization logic, payment records, or private user data in ordinary CMS content.

Handle missing, unpublished, invalid, or deleted CMS content gracefully.

Sanitize rich text where necessary.

## 12. API and Backend

Every protected endpoint must perform appropriate:

1. Authentication
2. Authorization
3. Input validation
4. Business-rule validation
5. Error handling
6. Rate limiting where abuse is possible
7. Safe response shaping

Never trust:

- Client-side validation
- Hidden form fields
- Client-provided roles
- Client-provided prices
- Client-provided payment status
- IDs merely because they came from the UI

Server-side validation is authoritative.

Never expose stack traces, database internals, credentials, tokens, or sensitive data to clients.

## 13. Authentication and Authorization

Authentication answers: **Who is this user?**

Authorization answers: **What is this user allowed to do?**

Never treat authentication as authorization.

Expected domain roles may include:

- STUDENT
- SCHOOL
- ORGANIZATION/partner roles as finalized by the product model
- ADMIN

Enforce permissions server-side. Hiding a UI button is never sufficient authorization.

## 14. Database

Important domain entities currently include:

- User
- Role
- Content
- Topic
- TeamMember
- Page
- Subscriber
- WaitlistEntry
- Inquiry
- Program
- School
- SchoolMembership
- Enrollment
- Lesson
- LessonProgress
- AccessCode
- Payment
- AuditLog

Database rules:

- Use foreign keys for real relationships.
- Add indexes for common query paths.
- Use unique constraints where required.
- Store timestamps consistently.
- Avoid unnecessary duplicated derived data.
- Use transactions for atomic operations.
- Preserve important financial/audit history.
- Use migrations for schema changes.

## 15. Payments

Payments are future functionality and must be treated as a security-sensitive subsystem.

When implemented:

- Calculate authoritative amounts server-side.
- Never trust client totals.
- Verify payment-provider webhooks.
- Make webhook processing idempotent.
- Store provider transaction references.
- Use explicit payment states.
- Prevent duplicate processing.
- Keep financial records auditable.

A frontend success message must never be the source of truth for payment completion.

## 16. Forms

Every important form needs:

- Client-side usability validation
- Server-side validation
- Loading state
- Success state
- Error state
- Accessible labels
- Clear error messages
- Spam/rate-limit protection where appropriate

Relevant forms include newsletter, waitlist, contact, school inquiry, and future enrollment/payment forms.

## 17. SEO

Public pages should include:

- Meaningful titles
- Meta descriptions
- Canonical URLs where appropriate
- Open Graph metadata
- Semantic headings
- Sitemap
- Robots configuration
- Structured data where justified
- Descriptive image alt text

SEO must not degrade content quality or user experience.

## 18. Performance

Prioritize mobile performance.

Prefer:

- Server rendering where appropriate
- Static generation/ISR where appropriate
- CDN media
- Responsive images
- Lazy loading
- Minimal client JavaScript
- Efficient database queries
- Appropriate caching

Avoid unnecessary large dependencies, unoptimized images, excessive client components, repeated database queries, and blocking third-party services.

## 19. Security

Never commit:

- API keys
- Passwords
- Database credentials
- Payment secrets
- OAuth secrets
- CMS credentials
- Private tokens

Use environment variables/platform secret management.

Validate and sanitize external input.

Do not log passwords, tokens, payment secrets, or sensitive personal information.

## 20. State Management

Use the simplest state mechanism that solves the problem.

Preference order:

1. Server state/server rendering
2. URL state for shareable search/filter state
3. Local component state
4. Shared client state only when genuinely necessary

Do not introduce a global state library merely to avoid passing a small number of props.

## 21. Testing

### Unit

Use for pure functions, validation, business rules, and data transformations.

### Integration

Use for APIs, database operations, authentication/authorization boundaries, and important external-service adapters.

### E2E

Prioritize:

- Content discovery
- Content detail
- Newsletter signup
- Waitlist signup
- School inquiry
- Authentication
- Course enrollment
- Learning progress
- Payment flow when implemented

Test user-visible behavior rather than implementation details.

## 22. Git

Prefer focused commits:

```text
feat: add content detail page
fix: handle invalid newsletter submissions
refactor: extract content repository
docs: update architecture guide
test: add enrollment validation tests
chore: update dependencies
```

Do not mix unrelated changes or reformat unrelated files.

Before completion, review the diff and remove debugging code and accidental files.

## 23. AI Coding Agent Rules

Before modifying code:

1. Read `AGENTS.md`.
2. Inspect the repository structure.
3. Inspect the relevant existing files.
4. Identify established patterns.
5. Read relevant project documentation.
6. Determine affected dependencies.
7. Make the smallest coherent change.

While modifying code:

- Reuse existing patterns.
- Do not rewrite working architecture without a requirement.
- Do not modify unrelated files.
- Do not remove functionality without explicit instruction.
- Do not invent APIs, fields, environment variables, or CMS fields.
- Do not assume packages are installed.
- Do not add dependencies without justification.
- Preserve security, accessibility, responsiveness, and SEO.

When requirements are ambiguous, use the least destructive interpretation. If the ambiguity affects architecture, data, authentication, payments, security, or major UX, surface the decision rather than silently inventing one.

After changes:

- Run relevant lint/type checks.
- Run relevant tests.
- Run the build when appropriate.
- Inspect the final diff.
- Report what changed, checks performed, important decisions, and known limitations.

## 24. DO / DON'T

### DO

- Keep components focused.
- Validate data server-side.
- Use semantic HTML.
- Build mobile-first.
- Keep editorial content CMS-managed.
- Keep video delivery efficient.
- Make forms accessible.
- Separate authentication from authorization.
- Use database constraints.
- Protect sensitive endpoints.
- Reuse existing patterns.
- Document architectural changes.
- Keep public content fast and SEO-friendly.
- Design for English first while keeping localization possible.
- Treat captions/transcripts as first-class content requirements.

### DON'T

- Don't put secrets in client code.
- Don't trust client-side validation.
- Don't trust client-supplied payment amounts.
- Don't expose database records unnecessarily.
- Don't make every component a Client Component.
- Don't hard-code CMS-managed content.
- Don't build giant monolithic components.
- Don't add dependencies without justification.
- Don't over-engineer V1.
- Don't introduce global state unnecessarily.
- Don't make the site look like a corporate NGO portal.
- Don't make the interface excessively childish.
- Don't animate without a UX reason.
- Don't sacrifice accessibility for visual effects.
- Don't silently change architecture.
- Don't rewrite unrelated code.
- Don't remove working features while implementing new ones.

## 25. Definition of Done

A feature is complete only when:

- Requirements are implemented.
- Existing functionality still works.
- TypeScript passes.
- Lint passes where configured.
- Relevant tests pass.
- Loading/error/empty states are handled.
- Responsive behavior is verified.
- Accessibility requirements are addressed.
- Server-side validation exists for untrusted input.
- Authorization is correct for protected features.
- SEO is addressed for public pages.
- No secrets are exposed.
- No unnecessary dependency was added.
- Documentation is updated when architecture or behavior changes.
- The final diff contains only intended changes.

## 26. Project Documentation

Keep these documents coordinated:

- `AGENTS.md` — engineering and AI-agent rules

from /home/tomio/Documents/repo/Terralearn/terralearn/docs
- `01-PRD.md` — product requirements
- `02-TDD.md` — technical architecture
- `03-App-Flow.md` — user/application flows
- `04-Design-Brief.md` — UX and visual direction
- `05-Backend-Schema.md` — logical backend/data model
- `06-Engineering-Plan.md` — build order and implementation plan

When documentation conflicts:

1. Current explicit product requirements take precedence for product behavior.
2. Security and data integrity take precedence over convenience.
3. Current deliberate architecture decisions take precedence over old assumptions.
4. Update affected documentation after a deliberate change.

## 27. TerraLearn Product Guardrail

The product must remain centered on:

> To bridge environmental and developmental education gaps with storytelling.

The main public experience should support the journey:

**Discover → Watch → Explore → Learn → Join**

Credibility should come from real content, accessibility, clarity, measurable impact, and a professional product experience—not from excessive corporate styling.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
