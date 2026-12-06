-- Drop legacy Content columns
ALTER TABLE "Content"
  DROP COLUMN IF EXISTS "thumbnailUrl",
  DROP COLUMN IF EXISTS "videoUrl",
  DROP COLUMN IF EXISTS "videoId",
  DROP COLUMN IF EXISTS "durationSeconds";

-- Drop legacy MuxVideo column
ALTER TABLE "MuxVideo" DROP COLUMN IF EXISTS "muxUploadId";

-- Drop Page.published boolean (replaced by status + publishedAt)
ALTER TABLE "Page" DROP COLUMN IF EXISTS "published";

-- Remove now-invalid check constraint (videoId column gone)
ALTER TABLE "Content" DROP CONSTRAINT IF EXISTS "content_type_fields_check";
-- Re-add updated constraint without videoId
ALTER TABLE "Content" ADD CONSTRAINT "content_type_fields_check" CHECK (
  ("type" = 'VIDEO'   AND "articleFormat" IS NULL AND "body" IS NULL)
  OR
  ("type" = 'ARTICLE')
);
