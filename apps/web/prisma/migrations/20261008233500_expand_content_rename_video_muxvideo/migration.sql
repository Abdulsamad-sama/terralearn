-- 1. Add ContentTopic join table (spec: ContentTopic model)
CREATE TABLE IF NOT EXISTS "ContentTopic" (
  "contentId" TEXT NOT NULL REFERENCES "Content"(id) ON DELETE CASCADE,
  "topicId"   TEXT NOT NULL REFERENCES "Topic"(id)   ON DELETE CASCADE,
  PRIMARY KEY ("contentId", "topicId")
);
-- Migrate existing implicit many-to-many to explicit if table exists
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = '_ContentToTopic') THEN
    INSERT INTO "ContentTopic" ("contentId", "topicId")
    SELECT "A", "B" FROM "_ContentToTopic"
    ON CONFLICT DO NOTHING;
    DROP TABLE "_ContentToTopic";
  END IF;
END $$;

-- 2. Add new Content fields (additive; old fields kept for code switch)
ALTER TABLE "Content"
  ADD COLUMN IF NOT EXISTS "type"          "ContentType",
  ADD COLUMN IF NOT EXISTS "articleFormat" "ArticleFormat",
  ADD COLUMN IF NOT EXISTS "body"          JSONB,
  ADD COLUMN IF NOT EXISTS "coverMediaId"  TEXT REFERENCES "Media"(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS "authorId"      TEXT REFERENCES "TeamMember"(id) ON DELETE SET NULL;

-- 3. Backfill type for all existing rows (they are all videos)
UPDATE "Content" SET "type" = 'VIDEO' WHERE "type" IS NULL;
ALTER TABLE "Content" ALTER COLUMN "type" SET NOT NULL;

-- 4. Add new Content indexes per spec
CREATE INDEX IF NOT EXISTS "Content_status_publishedAt_idx"    ON "Content"("status", "publishedAt");
CREATE INDEX IF NOT EXISTS "Content_type_status_idx"           ON "Content"("type", "status");
CREATE INDEX IF NOT EXISTS "Content_featured_publishedAt_idx"  ON "Content"("featured", "publishedAt");

-- 5. Rename Video table → MuxVideo (if Video exists)
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'Video') THEN
    ALTER TABLE "Video" RENAME TO "MuxVideo";
  END IF;
END $$;

-- 6. Add new MuxVideo columns
ALTER TABLE "MuxVideo"
  ADD COLUMN IF NOT EXISTS "contentId"        TEXT,
  ADD COLUMN IF NOT EXISTS "providerUploadId" TEXT,
  ADD COLUMN IF NOT EXISTS "thumbnailUrl"     TEXT;

-- 7. Rename columns (if old names exist)
DO $$
BEGIN
  IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'MuxVideo' AND column_name = 'muxAssetId') THEN
    ALTER TABLE "MuxVideo" RENAME COLUMN "muxAssetId" TO "providerAssetId";
  END IF;
  IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'MuxVideo' AND column_name = 'muxPlaybackId') THEN
    ALTER TABLE "MuxVideo" RENAME COLUMN "muxPlaybackId" TO "playbackId";
  END IF;
  IF EXISTS (SELECT FROM information_schema.columns WHERE table_name = 'MuxVideo' AND column_name = 'muxUploadId') THEN
    UPDATE "MuxVideo" SET "providerUploadId" = "muxUploadId" WHERE "providerUploadId" IS NULL;
  END IF;
END $$;

-- 8. Backfill contentId from Content.videoId (existing relation)
UPDATE "MuxVideo" mv
SET "contentId" = c.id
FROM "Content" c
WHERE c."videoId" = mv.id AND mv."contentId" IS NULL;

-- 9. Delete MuxVideo orphan rows (no contentId = no linked content)
DELETE FROM "MuxVideo" WHERE "contentId" IS NULL;

-- 10. Enforce NOT NULL and uniqueness
ALTER TABLE "MuxVideo" ALTER COLUMN "contentId" SET NOT NULL;
ALTER TABLE "MuxVideo" DROP CONSTRAINT IF EXISTS "MuxVideo_contentId_key";
ALTER TABLE "MuxVideo" ADD CONSTRAINT "MuxVideo_contentId_key" UNIQUE ("contentId");
ALTER TABLE "MuxVideo" DROP CONSTRAINT IF EXISTS "MuxVideo_contentId_fkey";
ALTER TABLE "MuxVideo" ADD CONSTRAINT "MuxVideo_contentId_fkey"
  FOREIGN KEY ("contentId") REFERENCES "Content"(id) ON DELETE CASCADE;
ALTER TABLE "MuxVideo" DROP CONSTRAINT IF EXISTS "MuxVideo_providerUploadId_key";
ALTER TABLE "MuxVideo" ADD CONSTRAINT "MuxVideo_providerUploadId_key" UNIQUE ("providerUploadId");

-- 11. Cast status to MuxVideoStatus enum
ALTER TABLE "MuxVideo" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "MuxVideo" ALTER COLUMN "status" TYPE TEXT USING "status"::TEXT;
ALTER TABLE "MuxVideo" ALTER COLUMN "status" TYPE "MuxVideoStatus"
  USING UPPER("status")::"MuxVideoStatus";
ALTER TABLE "MuxVideo" ALTER COLUMN "status" SET DEFAULT 'PREPARING';

-- 12. Add check constraint enforcing article/video field separation
ALTER TABLE "Content" DROP CONSTRAINT IF EXISTS "content_type_fields_check";
ALTER TABLE "Content" ADD CONSTRAINT "content_type_fields_check" CHECK (
  ("type" = 'VIDEO'   AND "articleFormat" IS NULL AND "body" IS NULL)
  OR
  ("type" = 'ARTICLE' AND "videoId" IS NULL)
);
