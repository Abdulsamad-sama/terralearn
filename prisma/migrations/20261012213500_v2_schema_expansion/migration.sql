-- CreateEnum
CREATE TYPE "VideoProvider" AS ENUM ('YOUTUBE');

-- CreateEnum
CREATE TYPE "PageStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "SubscriberStatus" AS ENUM ('ACTIVE', 'UNSUBSCRIBED');

-- CreateEnum
CREATE TYPE "InquiryStatus" AS ENUM ('PENDING', 'RESPONDED', 'ARCHIVED');

-- AlterEnum
ALTER TYPE "ProgramType" ADD VALUE 'CAMPAIGN';
ALTER TYPE "ProgramType" ADD VALUE 'ANNOUNCEMENT';

-- AlterTable ContentTopic
ALTER TABLE "ContentTopic" ADD COLUMN IF NOT EXISTS "sortOrder" INTEGER NOT NULL DEFAULT 0;

-- Safe string-to-enum casts
ALTER TABLE "Inquiry" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Inquiry" ALTER COLUMN "status" TYPE "InquiryStatus" USING ("status"::text::"InquiryStatus");
ALTER TABLE "Inquiry" ALTER COLUMN "status" SET DEFAULT 'PENDING';

ALTER TABLE "Page" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Page" ALTER COLUMN "status" TYPE "PageStatus" USING ("status"::text::"PageStatus");
ALTER TABLE "Page" ALTER COLUMN "status" SET DEFAULT 'DRAFT';

ALTER TABLE "Subscriber" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Subscriber" ALTER COLUMN "status" TYPE "SubscriberStatus" USING ("status"::text::"SubscriberStatus");
ALTER TABLE "Subscriber" ALTER COLUMN "status" SET DEFAULT 'ACTIVE';

-- AlterTable Program
ALTER TABLE "Program" ADD COLUMN IF NOT EXISTS "ctaLabel" TEXT,
ADD COLUMN IF NOT EXISTS "ctaUrl" TEXT,
ADD COLUMN IF NOT EXISTS "endsAt" TIMESTAMP(3),
ADD COLUMN IF NOT EXISTS "flyerMediaId" TEXT,
ADD COLUMN IF NOT EXISTS "startsAt" TIMESTAMP(3);

-- AlterTable Topic
ALTER TABLE "Topic" ADD COLUMN IF NOT EXISTS "coverMediaId" TEXT,
ADD COLUMN IF NOT EXISTS "sortOrder" INTEGER NOT NULL DEFAULT 0;

-- CreateTable ExternalVideo
CREATE TABLE IF NOT EXISTS "ExternalVideo" (
    "id" TEXT NOT NULL,
    "contentId" TEXT NOT NULL,
    "provider" "VideoProvider" NOT NULL,
    "providerVideoId" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "isShort" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ExternalVideo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "ExternalVideo_contentId_key" ON "ExternalVideo"("contentId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "ExternalVideo_provider_providerVideoId_key" ON "ExternalVideo"("provider", "providerVideoId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "ContentTopic_topicId_sortOrder_idx" ON "ContentTopic"("topicId", "sortOrder");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Topic_sortOrder_idx" ON "Topic"("sortOrder");

-- AddForeignKey
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'ExternalVideo_contentId_fkey'
  ) THEN
    ALTER TABLE "ExternalVideo" ADD CONSTRAINT "ExternalVideo_contentId_fkey" FOREIGN KEY ("contentId") REFERENCES "Content"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

-- AddForeignKey
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'Topic_coverMediaId_fkey'
  ) THEN
    ALTER TABLE "Topic" ADD CONSTRAINT "Topic_coverMediaId_fkey" FOREIGN KEY ("coverMediaId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

-- AddForeignKey
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'Program_flyerMediaId_fkey'
  ) THEN
    ALTER TABLE "Program" ADD CONSTRAINT "Program_flyerMediaId_fkey" FOREIGN KEY ("flyerMediaId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
