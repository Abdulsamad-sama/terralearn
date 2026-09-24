# TerraLearn Engineering Plan

## Build Philosophy
Build in vertical slices. Each phase should produce a testable increment. The public content experience must be useful before the LMS is built.

---

## Phase 0 — Product and Architecture Foundation
**Goal:** Remove ambiguity before implementation.

**Dependencies:** None.

**Tasks**
- Confirm sitemap and navigation.
- Confirm content model.
- Confirm CMS choice.
- Confirm brand assets and design tokens.
- Confirm hosting/domain strategy.
- Define analytics events.
- Define privacy/accessibility requirements.

**Acceptance criteria**
- Approved sitemap.
- Approved data model.
- CMS/editor workflow documented.
- Environment strategy documented.
- Critical user flows approved.

**Do**
- Keep V1 small.
- Make future LMS boundaries explicit.

**Don't**
- Build payments/auth before the first course requires them.
- Treat the CMS as the entire application database.

---


## Phase 1 — Repository and Web Foundation
**Goal:** Establish a production-quality frontend shell.

**Dependencies:** Phase 0.

**Tasks**
- Create TypeScript web app.
- Configure linting/formatting.
- Configure Tailwind/design tokens.
- Build layout, header, footer and navigation.
- Add responsive container/grid system.
- Add SEO metadata framework.
- Add error/loading/not-found states.

**Acceptance criteria**
- All core routes exist.
- Navigation works on mobile and desktop.
- Lighthouse-style performance/accessibility checks show no obvious structural problems.
- CI can build the project.

**Do**
- Use semantic HTML.
- Keep components composable.

**Don't**
- Put all UI in one page/component.
- Add dependencies without a reason.

---

## Phase 2 — CMS and Content Pipeline
**Goal:** Allow non-developers to publish content.

**Dependencies:** Phase 1.

**Tasks**
- Configure CMS.
- Create Content, Topic, Team and Page models.
- Implement draft/publish workflow.
- Connect CMS API.
- Add content validation.
- Add image/video fields.
- Add captions/transcript fields.

**Acceptance criteria**
- Editor can create content without code.
- Draft content is not publicly visible.
- Published content appears automatically.
- Unpublished content disappears from public listings.
- Content detail pages render correctly.

**Do**
- Treat CMS content as untrusted input.
- Cache published content.

**Don't**
- Store large raw videos in the application database.

---

## Phase 3 — Core Public Experience
**Goal:** Launch the public storytelling experience.

**Dependencies:** Phase 2.

**Tasks**
- Home page.
- Explore page.
- Content detail page.
- About.
- Impact.
- Schools & Partners.
- Get Involved.
- Courses coming soon.
- Footer/social links.
- Search/filter.

**Acceptance criteria**
- User can discover and play the introduction video.
- User can browse and filter stories.
- User can access transcript/captions.
- All primary pages are responsive.
- No dead-end primary navigation.

**Do**
- Prioritize content discovery.
- Keep donor credibility visible without turning the homepage into a corporate report.

**Don't**
- Invent testimonials, impact numbers or partner logos.

---

## Phase 4 — Conversion and Communication
**Goal:** Turn visitors into community members and institutional leads.

**Dependencies:** Phase 3.

**Tasks**
- Newsletter/subscriber form.
- Course waitlist.
- School/partner inquiry.
- Validation and rate limiting.
- Confirmation states.
- Email notifications.
- Analytics events.

**Acceptance criteria**
- Valid submissions persist.
- Duplicate emails are handled safely.
- Invalid submissions show useful errors.
- Staff receive inquiry notifications.
- Conversion events are measurable.

**Do**
- Minimize form fields.
- Explain why email is collected.

**Don't**
- Subscribe users without consent.
- Expose provider API keys.

---

## Phase 5 — Production Hardening
**Goal:** Make V1 safe and maintainable.

**Dependencies:** Phases 1–4.

**Tasks**
- Accessibility audit.
- Security review.
- Performance optimization.
- privacy & terms of service
- SEO audit.
- Error monitoring.
- Backups.
- Analytics verification.
- Browser/device QA.
- CMS editor training/documentation.

**Acceptance criteria**
- Critical accessibility issues resolved.
- No critical security findings.
- Forms are rate-limited.
- Production backup/restore procedure tested.
- Core journeys pass end-to-end tests.

**Do**
- Test mobile-first.
- Test with keyboard and screen reader.

**Don't**
- Ship because the desktop homepage looks good while mobile flows fail.

---

## Phase 6 — Learning Platform Foundation
**Goal:** Add accounts and courses when a real program is ready.

**Dependencies:** V1 production stability + defined course requirements.

**Tasks**
- Authentication.
- User roles.
- School accounts.
- School access codes.
- Programs/courses.
- Lessons.
- Enrollment.
- Progress tracking.
- Student dashboard.

**Acceptance criteria**
- A student can authenticate.
- A school can provision access.
- Student can enroll/access an assigned course.
- Lesson progress persists.
- Unauthorized users cannot access protected learning data.

**Do**
- Separate learning data from editorial content.
- Design for ~20,000 participants.

**Don't**
- Build a full school ERP unless the product requirements justify it.

---

## Phase 7 — Payments and Advanced Learning
**Goal:** Enable paid programs and deeper learning operations.

**Dependencies:** Phase 6 + confirmed pricing/payment requirements.

**Tasks**
- Payment provider integration.
- Webhook verification.
- Enrollment-after-payment.
- Payment records.
- Certificates.
- Assessments.
- School reporting.

**Acceptance criteria**
- Successful payment creates/activates the correct enrollment.
- Failed/abandoned payments do not grant paid access.
- Webhooks are idempotent.
- Payment history is auditable.

**Do**
- Treat provider webhooks as payment truth.
- Store amounts in minor currency units.

**Don't**
- Trust client-side payment success alone.

---

## Cross-phase Definition of Done
A feature is complete when:
- Requirements are met.
- UI is responsive.
- Accessibility states are implemented.
- Server-side validation exists for mutations.
- Errors/loading/empty states exist.
- Analytics are instrumented where relevant.
- Tests cover critical behavior.
- Documentation is updated.
- No secrets are committed.
