# TerraLearn Product Requirements Document (PRD)

## 1. Product Overview
TerraLearn is an African environmental and developmental education platform that uses storytelling and video to help young people understand their environment and development-related issues. The initial public website is a content-led platform with a future learning application.

**Mission:** Bridge environmental and developmental education gaps with storytelling.
**Initial market:** Nigeria, with planned expansion across Africa.
**Primary audience:** Young people aged 5–17.
**Customers/stakeholders:** Schools, libraries, parents, NGOs, government, donors and partners.
**Preferred domain:** Terralearn.org.

## 2. Problem
Environmental and developmental education can be difficult to access, contextualize and make engaging for young people. TerraLearn needs a credible digital home that makes its storytelling content discoverable while giving schools, families and institutions a clear path to engage.

## 3. Goals
1. Establish credibility with donors and partners.
2. Showcase TerraLearn's video storytelling.
3. Build an email/community audience.
4. Create a clear path to future program enrollment.
5. Make the platform manageable by the founder without developer intervention.
6. Establish an information architecture that can later support courses, accounts, payments and school access.

## 4. Success Metrics
- 5,000+ monthly visitors within six months.
- 1,000+ email subscribers.
- 50+ school/teacher inquiries.
- 2+ partnership agreements.
- At least one grant/funding commitment partly influenced by website credibility.
- Year-one target: 30,000–50,000 monthly visitors.
- Year-one target: 50 school/teacher signups.

## 5. V1 Scope
### Public
- Home
- Explore / content library
- Content detail pages
- Courses / waitlist
- About
- Impact
- Schools & Partners
- Get Involved
- Contact/footer
- Newsletter/email signup
- Social links
- Search and basic content filtering
- Accessible captions/transcripts for video

### Admin/CMS
- Manage pages
- Manage video/story content
- Manage categories/topics
- Manage team members
- Manage courses/waitlist copy
- Manage featured content
- Review inquiries and subscribers

### Future, not required for launch
- Student accounts
- School accounts
- School-provided access codes
- Course enrollment
- Payments
- Learning progress
- Certificates
- School reporting
- Advanced analytics dashboard
- Multilingual publishing beyond English

## 6. Content
Initial video requirement: publish the first/introduction video. Add the 30-minute compilation when ready. TerraLearn publishes weekly and currently has approximately 15 social videos. Captions and transcripts are required.

Content fields should include title, description, thumbnail, video URL, transcript, captions, topic, age range, duration, publication date, status and SEO metadata.

## 7. Functional Requirements
### FR-01 Navigation
Users can reach every primary public section from the global navigation.

### FR-02 Content discovery
Users can browse and search published content. Cards display thumbnail, title, topic, age range and duration.

### FR-03 Content viewing
A content detail page provides video, description, transcript/captions, related content and sharing.

### FR-04 Waitlist
Visitors can submit an email to join the course/program waitlist. Duplicate submissions are handled gracefully.

### FR-05 School/partner inquiry
Organizations can submit an inquiry with organization type, contact details, message and optional program interest.

### FR-06 CMS
Authorized staff can create, edit, publish, unpublish and feature content without developer assistance.

### FR-07 Accessibility
Keyboard navigation, semantic HTML, visible focus states, sufficient contrast, captions and transcripts are required.

### FR-08 Responsive design
Core journeys work on mobile, tablet and desktop.

### FR-09 SEO
Pages have editable title, description, canonical URL, Open Graph metadata and structured content where appropriate.

### FR-10 Analytics
Track page views, content views, video interactions, waitlist submissions and school/partner inquiry submissions.

## 8. Non-functional Requirements
- Fast initial page load and optimized media.
- CDN-backed image/video delivery.
- Secure form handling and server-side validation.
- Rate limiting on public forms.
- Backups for application data.
- WCAG-oriented accessibility.
- Privacy-conscious analytics.
- Scalable architecture for future 20,000+ participants.

## 9. Acceptance
V1 is launch-ready when all P0 journeys work on current major browsers and mobile sizes, content can be managed without code, forms are protected and persisted, the introduction video is accessible with captions/transcript, analytics events fire, SEO metadata is present, and there are no critical accessibility or security defects.
