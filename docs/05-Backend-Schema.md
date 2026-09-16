# TerraLearn Backend Schema

Below is a logical relational schema. It is designed so the initial content-led product can ship without prematurely building the complete LMS.

## Core Editorial
### User
- id UUID PK
- email unique
- name
- passwordHash/authProviderId
- role
- createdAt
- updatedAt

### Role
ADMIN | EDITOR | SCHOOL_ADMIN | STUDENT | TEACHER | PARENT | PARTNER

### Content
- id UUID PK
- title
- slug unique
- excerpt
- description
- thumbnailUrl
- videoUrl
- transcript
- captionsUrl
- durationSeconds
- ageMin
- ageMax
- status DRAFT | REVIEW | PUBLISHED | ARCHIVED
- publishedAt
- featured
- seoTitle
- seoDescription
- createdAt
- updatedAt

### Topic
- id
- name
- slug
- description

### ContentTopic
- contentId
- topicId
- composite PK

### TeamMember
- id
- name
- roleTitle
- bio
- photoUrl
- socialUrl
- sortOrder
- published

### Page
- id
- slug unique
- title
- body/richContent
- seoTitle
- seoDescription
- published

## Audience / Conversion
### Subscriber
- id
- email unique
- firstName
- source
- status ACTIVE | UNSUBSCRIBED
- consentAt
- createdAt

### WaitlistEntry
- id
- email
- programId nullable
- source
- createdAt
- unique(email, programId)

### Inquiry
- id
- organizationName
- organizationType SCHOOL | LIBRARY | NGO | GOVERNMENT | OTHER
- contactName
- email
- phone nullable
- message
- status NEW | CONTACTED | CLOSED
- createdAt

### Program
- id
- name
- slug
- description
- status COMING_SOON | OPEN | CLOSED
- price nullable
- currency nullable
- enrollmentOpensAt nullable

## Future Learning
### School
- id
- name
- code unique
- contactEmail
- status ACTIVE | INACTIVE

### SchoolMembership
- id
- schoolId
- userId
- role STUDENT | TEACHER | SCHOOL_ADMIN

### Enrollment
- id
- userId
- programId
- status ACTIVE | COMPLETED | CANCELLED
- enrolledAt
- completedAt nullable

### Lesson
- id
- programId
- title
- slug
- description
- content
- videoUrl
- orderIndex
- published

### LessonProgress
- id
- enrollmentId
- lessonId
- progressPercent
- completedAt nullable
- updatedAt

### AccessCode
- id
- schoolId
- codeHash
- expiresAt nullable
- maxUses nullable
- uses
- active

## Future Payments
### Payment
- id
- userId
- enrollmentId
- provider
- providerReference unique
- amountMinor
- currency
- status
- paidAt nullable
- metadata JSON

## Operations
### AuditLog
- id
- actorUserId nullable
- action
- entityType
- entityId
- metadata JSON
- createdAt

### Recommendation
Can be added later if content personalization becomes a requirement.

## Relationships
User 1—N Enrollment
Program 1—N Enrollment
Program 1—N Lesson
Enrollment 1—N LessonProgress
School N—N User through SchoolMembership
School 1—N AccessCode
Content N—N Topic through ContentTopic
