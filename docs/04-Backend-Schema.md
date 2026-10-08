# TerraLearn V1 — Backend Schema

## Core entities
`User`, `TeamMember`, `Content`, `Topic`, `ContentTopic`, `MuxVideo`, `Media`, `Page`, `Program`, `Subscriber`, `Inquiry`, `AuditLog`.

## Enums
```prisma
enum UserRole { ADMIN EDITOR }
enum ContentType { VIDEO ARTICLE }
enum ContentStatus { DRAFT READY_FOR_REVIEW CHANGES_REQUESTED PUBLISHED ARCHIVED }
enum ArticleFormat { EXPLAINER HOW_TO GUIDE STORY NEWS }
enum MediaType { IMAGE DOCUMENT }
```

## User
Authentication may already own identity fields. TerraLearn adds `role UserRole`. **Do not use `@default(STUDENT)` in V1** because students are not V1 users. Provision CMS users explicitly as ADMIN/EDITOR.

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
```text
id, type, status, title, slug, excerpt, description, body(Json),
coverMediaId, authorId, articleFormat, ageMin, ageMax, featured,
publishedAt, seoTitle, seoDescription, createdAt, updatedAt
```
Index status/publishedAt, type/status and featured/publishedAt.

## MuxVideo
```text
id, contentId(unique), providerAssetId, playbackId, status, duration, thumbnailUrl, timestamps
```

## Media
```prisma
model Media {
  id String @id @default(cuid())
  type MediaType
  filename String
  url String
  storageKey String?
  mimeType String?
  size Int?
  width Int?
  height Int?
  altText String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  @@index([type])
  @@index([createdAt])
}
```

## Page
`id, slug(unique), title, status, sections(Json), seoTitle, seoDescription, publishedAt, timestamps`.

## Program
`id, title, slug(unique), description, imageUrl, targetAudience, launchText, published, timestamps`. No enrollment relation.

## Subscriber
`id, email(unique), status, source, subscribedAt, unsubscribedAt, timestamps`.

## Inquiry
`id, name, email, organization, category, message, status, timestamps`.

## AuditLog
`id, actorId, action, entityType, entityId, metadata(Json), createdAt`.

## Explicitly absent
Do not create V1 models for Enrollment, Lesson, LessonProgress, Certificate, School, SchoolMembership, AccessCode, StudentProfile, Payment, CourseProgress or Recommendation.
