-- Step 1: Null out illegal roles (preserves user rows in audit logs)
UPDATE "user" SET "role" = NULL WHERE "role"::TEXT IN ('STUDENT', 'SCHOOL_ADMIN');

-- Step 2: Drop LMS tables in FK-safe order
DROP TABLE IF EXISTS "LessonProgress" CASCADE;
DROP TABLE IF EXISTS "Lesson" CASCADE;
DROP TABLE IF EXISTS "Enrollment" CASCADE;
DROP TABLE IF EXISTS "AccessCode" CASCADE;
DROP TABLE IF EXISTS "SchoolMembership" CASCADE;
DROP TABLE IF EXISTS "School" CASCADE;
DROP TABLE IF EXISTS "Payment" CASCADE;

-- Step 3: Reshape UserRole enum (Postgres pattern for removing values)
ALTER TABLE "user" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "user" ALTER COLUMN "role" TYPE TEXT USING "role"::TEXT;
DROP TYPE IF EXISTS "UserRole";
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'EDITOR');
ALTER TABLE "user" ALTER COLUMN "role" TYPE "UserRole" USING "role"::"UserRole";

-- Step 4: Add new enums
CREATE TYPE "ContentType" AS ENUM ('VIDEO', 'ARTICLE');
CREATE TYPE "ArticleFormat" AS ENUM ('EXPLAINER', 'HOW_TO', 'GUIDE', 'STORY', 'NEWS');
CREATE TYPE "MuxVideoStatus" AS ENUM ('PREPARING', 'UPLOADING', 'PROCESSING', 'READY', 'ERRORED');
CREATE TYPE "ProgramType" AS ENUM ('COURSE', 'EVENT');

-- Step 5: Reshape Program — keep existing rows
ALTER TABLE "Program" RENAME COLUMN "name" TO "title";
ALTER TABLE "Program"
  ADD COLUMN "targetAudience" TEXT,
  ADD COLUMN "launchText" TEXT,
  ADD COLUMN "published" BOOLEAN NOT NULL DEFAULT false;
-- Backfill: rows with status=COMING_SOON → published=true
UPDATE "Program" SET "published" = true WHERE "status" = 'COMING_SOON';
-- Add ProgramType enum column (replaces text type column)
ALTER TABLE "Program" ALTER COLUMN "type" DROP DEFAULT;
ALTER TABLE "Program" ALTER COLUMN "type" TYPE TEXT USING "type"::TEXT;
ALTER TABLE "Program" ALTER COLUMN "type" TYPE "ProgramType" USING "type"::"ProgramType";
-- Drop enrollment-era columns
ALTER TABLE "Program"
  DROP COLUMN IF EXISTS "status",
  DROP COLUMN IF EXISTS "price",
  DROP COLUMN IF EXISTS "currency",
  DROP COLUMN IF EXISTS "enrollmentOpensAt";

-- Step 6: Rename AuditLog.actorUserId → actorId (spec name)
ALTER TABLE "AuditLog" RENAME COLUMN "actorUserId" TO "actorId";

-- Step 7: Add missing Subscriber fields per spec
ALTER TABLE "Subscriber"
  ADD COLUMN IF NOT EXISTS "status" TEXT NOT NULL DEFAULT 'ACTIVE',
  ADD COLUMN IF NOT EXISTS "subscribedAt" TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS "unsubscribedAt" TIMESTAMPTZ;
UPDATE "Subscriber" SET "subscribedAt" = "createdAt" WHERE "subscribedAt" IS NULL;

-- Step 8: Add missing Inquiry fields per spec
ALTER TABLE "Inquiry"
  ADD COLUMN IF NOT EXISTS "category" TEXT;

-- Step 9: Add missing Page fields per spec
ALTER TABLE "Page"
  ADD COLUMN IF NOT EXISTS "status" TEXT NOT NULL DEFAULT 'DRAFT',
  ADD COLUMN IF NOT EXISTS "sections" JSONB,
  ADD COLUMN IF NOT EXISTS "publishedAt" TIMESTAMPTZ;
UPDATE "Page" SET "status" = 'PUBLISHED', "publishedAt" = "updatedAt"
  WHERE "published" = true;
