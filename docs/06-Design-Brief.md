# TerraLearn V1 — Design Brief

## Direction
TerraLearn should feel like a modern environmental education content brand with African identity, youthful energy and institutional credibility. Reference principle: **Netflix-like content discovery + National Geographic-like educational storytelling + modern African startup polish**, without copying visual assets.

## Personality
Warm, curious, optimistic, environmental, community-driven, youthful, credible, African and human.

## Avoid
Corporate/boring NGO aesthetic; overly childish UI; excessive gradients/animation; generic stock-photo layouts; dashboard-style public homepage; clutter; huge empty sections with little content.

## Navigation
Public header: Explore, About, Impact, Schools & Partners, Courses, plus a 'Get involved' CTA to /get-involved. No sign-in or account links anywhere in the public UI. Staff log in at /login via a footer link.

## Home
Large hero, intro/featured video, content discovery, topic cards, Why TerraLearn, coming-soon programs, schools/partners, newsletter CTA.

## Cards
Thumbnail → content type → title → excerpt → topic/age/duration.

## Content detail
Video: large player, title, metadata, description, captions, transcript, related content. Article: cover, title, author/date, body, related content.

## Design tokens
The design system is defined once as tokens in the Tailwind theme and used by every page and CMS screen. Token groups: semantic colors (surface, ink, line, brand, accent, and status colors for DRAFT / READY_FOR_REVIEW / PUBLISHED / CHANGES_REQUESTED / ARCHIVED), font families and type scale, spacing scale, container widths, radius, shadows, motion durations, breakpoints. Actual values are chosen once at the start of Phase 0 from the approved brand direction; no component may introduce its own color, size or font.

## Accessibility
Keyboard, screen reader, focus states, contrast, captions/transcripts, alt text, reduced motion and mobile responsiveness. Never rely on color alone.

## CMS design
Editorial productivity over decoration: clear sidebar, statuses, save/publish actions, validation, preview, searchable media and concise feedback.

## Page editing principle
Engineering controls components, layout, design tokens, responsiveness and accessibility. CMS controls copy, approved media, content references, CTAs and SEO.

## Coming Soon
Courses should explain what is being built and provide a waitlist path rather than showing a dead empty page.
