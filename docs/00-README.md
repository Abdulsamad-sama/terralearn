# TerraLearn V1 — Documentation Baseline

**Product:** TerraLearn | **Domain:** terralearn.org | **Scope:** V1

TerraLearn V1 is a media-rich environmental education and storytelling platform for young people, operating from Nigeria with an African expansion direction. V1 is a **content platform + custom CMS**, not an LMS.

## Product position
An African environmental education and storytelling platform helping young people understand their world and shape a better future.

## Core experience
**Learn → Explore → Take Action**

## V1 public product
- Home
- Explore
- Dynamic content detail pages
- About
- Impact
- Schools & Partners
- Get Involved
- Contact
- Courses/Programs: polished Coming Soon + waitlist
- Newsletter/community signup
- SEO, accessibility, responsive design, analytics

## V1 CMS
- Dashboard
- Content (Videos and Articles as filtered views)
- Videos (Mux status view of Content)
- Topics
- Structured Pages
- Courses & Events (coming-soon records only; no registration or payments)
- Media
- Team
- Subscribers
- Inquiries
- Users (ADMIN)
- Audit Logs (ADMIN)
- Settings (ADMIN)
- CMS Guide (static help)
- ADMIN / EDITOR RBAC
- Draft → Review → Publish workflow

## Approved stack
Next.js + TypeScript + Tailwind CSS + PostgreSQL + Prisma + custom TerraLearn CMS + Mux + Cloudflare R2 + Cloudflare DNS/WAF/edge + Vercel + Resend + PostHog + BlockNote core.

## Explicitly NOT V1
Student accounts/dashboards, school accounts/dashboards, enrollment, lessons/progress, certificates, access codes, school management, learning payments, LMS features, Paystack, full content versioning, arbitrary page builder, automatic social ingestion, automatic Google Drive ingestion, recommendation engine, and Mux Live unless an actual V1 event requires it.

## Audience
Primary: ages 5–17. Secondary: parents, teachers, schools, libraries, NGOs, government, donors and partners. English first; Hausa, Igbo, Yoruba and Pidgin later.

## Business goals
Build credibility, showcase content, grow email/community, and prepare for future programs. Initial targets include 5,000+ monthly visitors, 1,000+ subscribers, 50+ school/teacher inquiries, 2+ partnerships and 1 grant/funding commitment influenced by website credibility.

## Source of truth
When implementation and this documentation differ, confirm the approved product decision, update the documentation, then update code. Do not add deferred functionality merely because the architecture can support it.
