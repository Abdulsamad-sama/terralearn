# TerraLearn V1 — Backend Schema

## Core entities
`User`, `TeamMember`, `Content`, `Topic`, `ContentTopic`, `MuxVideo`, `ExternalVideo`, `Media`, `Page`, `Program`, `WaitlistEntry`, `Subscriber`, `Inquiry`, `AuditLog`, `Setting`.

## Enums
```prisma
enum UserRole { ADMIN EDITOR }
enum ContentType { VIDEO ARTICLE }
enum ContentStatus { DRAFT READY_FOR_REVIEW CHANGES_REQUESTED PUBLISHED ARCHIVED }
enum ArticleFormat { EXPLAINER HOW_TO GUIDE STORY NEWS }
enum MediaType { IMAGE DOCUMENT }
enum ProgramType { COURSE EVENT CAMPAIGN ANNOUNCEMENT }
enum VideoProvider { YOUTUBE VIMEO }
enum PageStatus { DRAFT PUBLISHED ARCHIVED }
enum SubscriberStatus { ACTIVE UNSUBSCRIBED }
enum InquiryStatus { PENDING IN_REVIEW RESOLVED ARCHIVED }
```

## User
Authentication owned by Better Auth (`user`, `session`, `account`, `verification`). TerraLearn adds `role UserRole`. **Do not use `@default(STUDENT)` in V1** because students are not V1 users. Provision CMS users explicitly as ADMIN/EDITOR.

## TeamMember
```prisma
model TeamMember {
  id String @id @default(cuid())
  userId String? @unique
  name String
  roleTitle String?
  bio String?
  photoUrl String?
  socialUrl String?
  sortOrder Int @default(0)
  published Boolean @default(false)
  user User? @relation(fields: [userId], references: [id], onDelete: SetNull)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  @@index([published, sortOrder])
}
```

## Content
A video is an item in the single video library (`Content` with `type = VIDEO`).
```text
id, type, status, title, slug, excerpt, description, body(Json),
coverMediaId, authorId, articleFormat, ageMin, ageMax, featured,
publishedAt, seoTitle, seoDescription, transcript, captionsUrl, createdAt, updatedAt
```
Index `[status, publishedAt]`, `[type, status]`, and `[featured, publishedAt]`.
Relations:
- `cover`: `Media?` (`coverMediaId`)
- `author`: `TeamMember?` (`authorId`)
- `muxVideo`: `MuxVideo?`
- `externalVideo`: `ExternalVideo?`
- `topics`: `ContentTopic[]`

*Publish rule: A VIDEO must have exactly one of `muxVideo` (status READY) or `externalVideo` to publish. Enforced in Zod schema and `assertVideoSource`.*

## ExternalVideo
Stores external video sources (e.g. YouTube).
```prisma
model ExternalVideo {
  id              String        @id @default(cuid())
  contentId       String        @unique
  content         Content       @relation("ContentExternalVideo", fields: [contentId], references: [id], onDelete: Cascade)
  provider        VideoProvider
  providerVideoId String
  sourceUrl       String
  isShort         Boolean       @default(false)
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  @@unique([provider, providerVideoId])
}
```

## MuxVideo
```prisma
model MuxVideo {
  id               String         @id @default(cuid())
  contentId        String         @unique
  content          Content        @relation("ContentMuxVideo", fields: [contentId], references: [id], onDelete: Cascade)
  providerUploadId String?        @unique
  providerAssetId  String?        @unique
  playbackId       String?        @unique
  status           MuxVideoStatus @default(PREPARING)
  durationSeconds  Float?
  thumbnailUrl     String?
  createdAt        DateTime       @default(now())
  updatedAt        DateTime       @updatedAt
}
```

## Topic & ContentTopic
```prisma
model Topic {
  id           String         @id @default(cuid())
  name         String
  slug         String         @unique
  description  String?
  coverMediaId String?
  cover        Media?         @relation("TopicCover", fields: [coverMediaId], references: [id], onDelete: SetNull)
  contents     ContentTopic[]
  createdAt    DateTime       @default(now())
  updatedAt    DateTime       @updatedAt
}

model ContentTopic {
  contentId String
  topicId   String
  sortOrder Int     @default(0)
  content   Content @relation(fields: [contentId], references: [id], onDelete: Cascade)
  topic     Topic   @relation(fields: [topicId], references: [id], onDelete: Cascade)

  @@id([contentId, topicId])
  @@index([topicId, sortOrder])
}
```

## Media
Images and documents only (never videos).
```prisma
model Media {
  id         String    @id @default(cuid())
  type       MediaType
  filename   String
  url        String
  storageKey String?
  mimeType   String?
  size       Int?
  width      Int?
  height     Int?
  altText    String?
  createdAt  DateTime  @default(now())
  updatedAt  DateTime  @updatedAt

  @@index([type])
  @@index([createdAt])
}
```

## Page
```text
id, slug(unique), title, status(PageStatus), sections(Json), body, seoTitle, seoDescription, publishedAt, createdAt, updatedAt
```

## Program (Courses & Events)
```prisma
model Program {
  id             String      @id @default(cuid())
  title          String
  slug           String      @unique
  type           ProgramType @default(COURSE)
  description    String?
  targetAudience String?
  launchText     String?
  published      Boolean     @default(false)
  startsAt       DateTime?
  endsAt         DateTime?
  ctaUrl         String?
  ctaLabel       String?
  flyerMediaId   String?
  flyer          Media?      @relation("ProgramFlyer", fields: [flyerMediaId], references: [id], onDelete: SetNull)
  imageUrl       String?     // Kept temporarily for backwards compatibility
  createdAt      DateTime    @default(now())
  updatedAt      DateTime    @updatedAt
}
```

## WaitlistEntry
`id, name, email(unique), role, createdAt`.

## Subscriber
`id, email(unique), status(SubscriberStatus), source, subscribedAt, unsubscribedAt, createdAt`.

## Inquiry
`id, name, email, organization, category, message, status(InquiryStatus), createdAt`.

## AuditLog
`id, actorId, action, entityType, entityId, metadata(Json), createdAt`.

## Explicitly absent
Do not create V1 models for Enrollment, Lesson, LessonProgress, Certificate, School, SchoolMembership, AccessCode, StudentProfile, Payment, CourseProgress or Recommendation.
