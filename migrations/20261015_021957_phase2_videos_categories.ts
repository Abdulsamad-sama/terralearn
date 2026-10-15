import { sql, type MigrateDownArgs, type MigrateUpArgs } from "@payloadcms/db-postgres";

/**
 * Add the Phase 2 editorial collections without recreating or replacing Phase 1 tables.
 * The Phase 1 migration is intentionally hand-authored and has no Drizzle baseline snapshot,
 * so the first generated diff included the existing users/media/roles tables as new objects.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "public"."enum_videos_thumbnail_status" AS ENUM ('pending', 'available', 'missing');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      CREATE TYPE "public"."enum_videos_status" AS ENUM ('draft', 'published');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      CREATE TYPE "public"."enum__videos_v_version_thumbnail_status" AS ENUM ('pending', 'available', 'missing');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      CREATE TYPE "public"."enum__videos_v_version_status" AS ENUM ('draft', 'published');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      CREATE TYPE "public"."enum_categories_status" AS ENUM ('draft', 'published');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      CREATE TYPE "public"."enum__categories_v_version_status" AS ENUM ('draft', 'published');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      CREATE TYPE "public"."enum_roles_permissions_resource" AS ENUM (
        'announcements', 'campaigns', 'categories', 'courses', 'events', 'faq', 'home', 'inquiries',
        'logos', 'media', 'pages', 'siteSettings', 'subscribers', 'testimonials', 'videos', 'waitlist'
      );
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;

    CREATE TABLE IF NOT EXISTS "videos" (
      "id" serial PRIMARY KEY NOT NULL,
      "title" varchar,
      "slug" varchar,
      "youtube_url" varchar,
      "provider_video_id" varchar,
      "is_short" boolean DEFAULT false,
      "source_url" varchar,
      "cover_id" integer,
      "thumbnail_status" "enum_videos_thumbnail_status" DEFAULT 'pending',
      "description" varchar,
      "sort_order" numeric DEFAULT 0,
      "age_min" numeric,
      "age_max" numeric,
      "seo_title" varchar,
      "seo_description" varchar,
      "transcript" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "_status" "enum_videos_status" DEFAULT 'draft'
    );
    CREATE TABLE IF NOT EXISTS "videos_rels" (
      "id" serial PRIMARY KEY NOT NULL,
      "order" integer,
      "parent_id" integer NOT NULL,
      "path" varchar NOT NULL,
      "categories_id" integer
    );
    CREATE TABLE IF NOT EXISTS "_videos_v" (
      "id" serial PRIMARY KEY NOT NULL,
      "parent_id" integer,
      "version_title" varchar,
      "version_slug" varchar,
      "version_youtube_url" varchar,
      "version_provider_video_id" varchar,
      "version_is_short" boolean DEFAULT false,
      "version_source_url" varchar,
      "version_cover_id" integer,
      "version_thumbnail_status" "enum__videos_v_version_thumbnail_status" DEFAULT 'pending',
      "version_description" varchar,
      "version_sort_order" numeric DEFAULT 0,
      "version_age_min" numeric,
      "version_age_max" numeric,
      "version_seo_title" varchar,
      "version_seo_description" varchar,
      "version_transcript" varchar,
      "version_updated_at" timestamp(3) with time zone,
      "version_created_at" timestamp(3) with time zone,
      "version__status" "enum__videos_v_version_status" DEFAULT 'draft',
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "latest" boolean
    );
    CREATE TABLE IF NOT EXISTS "_videos_v_rels" (
      "id" serial PRIMARY KEY NOT NULL,
      "order" integer,
      "parent_id" integer NOT NULL,
      "path" varchar NOT NULL,
      "categories_id" integer
    );
    CREATE TABLE IF NOT EXISTS "categories" (
      "id" serial PRIMARY KEY NOT NULL,
      "name" varchar,
      "slug" varchar,
      "description" varchar,
      "cover_id" integer,
      "sort_order" numeric DEFAULT 0,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "_status" "enum_categories_status" DEFAULT 'draft'
    );
    CREATE TABLE IF NOT EXISTS "_categories_v" (
      "id" serial PRIMARY KEY NOT NULL,
      "parent_id" integer,
      "version_name" varchar,
      "version_slug" varchar,
      "version_description" varchar,
      "version_cover_id" integer,
      "version_sort_order" numeric DEFAULT 0,
      "version_updated_at" timestamp(3) with time zone,
      "version_created_at" timestamp(3) with time zone,
      "version__status" "enum__categories_v_version_status" DEFAULT 'draft',
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "latest" boolean
    );

    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "videos_id" integer;
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "categories_id" integer;
    ALTER TABLE "roles_permissions" ALTER COLUMN "resource" TYPE "enum_roles_permissions_resource"
      USING "resource"::text::"enum_roles_permissions_resource";

    DO $$ BEGIN
      ALTER TABLE "videos" ADD CONSTRAINT "videos_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "videos_rels" ADD CONSTRAINT "videos_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."videos"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "videos_rels" ADD CONSTRAINT "videos_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "_videos_v" ADD CONSTRAINT "_videos_v_parent_id_videos_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "_videos_v" ADD CONSTRAINT "_videos_v_version_cover_id_media_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "_videos_v_rels" ADD CONSTRAINT "_videos_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_videos_v"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "_videos_v_rels" ADD CONSTRAINT "_videos_v_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "categories" ADD CONSTRAINT "categories_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "_categories_v" ADD CONSTRAINT "_categories_v_parent_id_categories_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "_categories_v" ADD CONSTRAINT "_categories_v_version_cover_id_media_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_videos_fk" FOREIGN KEY ("videos_id") REFERENCES "public"."videos"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;

    CREATE UNIQUE INDEX IF NOT EXISTS "videos_slug_idx" ON "videos" USING btree ("slug");
    CREATE UNIQUE INDEX IF NOT EXISTS "videos_provider_video_id_idx" ON "videos" USING btree ("provider_video_id");
    CREATE INDEX IF NOT EXISTS "videos_cover_idx" ON "videos" USING btree ("cover_id");
    CREATE INDEX IF NOT EXISTS "videos_updated_at_idx" ON "videos" USING btree ("updated_at");
    CREATE INDEX IF NOT EXISTS "videos_created_at_idx" ON "videos" USING btree ("created_at");
    CREATE INDEX IF NOT EXISTS "videos__status_idx" ON "videos" USING btree ("_status");
    CREATE INDEX IF NOT EXISTS "videos_rels_order_idx" ON "videos_rels" USING btree ("order");
    CREATE INDEX IF NOT EXISTS "videos_rels_parent_idx" ON "videos_rels" USING btree ("parent_id");
    CREATE INDEX IF NOT EXISTS "videos_rels_path_idx" ON "videos_rels" USING btree ("path");
    CREATE INDEX IF NOT EXISTS "videos_rels_categories_id_idx" ON "videos_rels" USING btree ("categories_id");
    CREATE INDEX IF NOT EXISTS "_videos_v_parent_idx" ON "_videos_v" USING btree ("parent_id");
    CREATE INDEX IF NOT EXISTS "_videos_v_version_version_slug_idx" ON "_videos_v" USING btree ("version_slug");
    CREATE INDEX IF NOT EXISTS "_videos_v_version_version_provider_video_id_idx" ON "_videos_v" USING btree ("version_provider_video_id");
    CREATE INDEX IF NOT EXISTS "_videos_v_version_version_cover_idx" ON "_videos_v" USING btree ("version_cover_id");
    CREATE INDEX IF NOT EXISTS "_videos_v_version_version_updated_at_idx" ON "_videos_v" USING btree ("version_updated_at");
    CREATE INDEX IF NOT EXISTS "_videos_v_version_version_created_at_idx" ON "_videos_v" USING btree ("version_created_at");
    CREATE INDEX IF NOT EXISTS "_videos_v_version_version__status_idx" ON "_videos_v" USING btree ("version__status");
    CREATE INDEX IF NOT EXISTS "_videos_v_created_at_idx" ON "_videos_v" USING btree ("created_at");
    CREATE INDEX IF NOT EXISTS "_videos_v_updated_at_idx" ON "_videos_v" USING btree ("updated_at");
    CREATE INDEX IF NOT EXISTS "_videos_v_latest_idx" ON "_videos_v" USING btree ("latest");
    CREATE INDEX IF NOT EXISTS "_videos_v_rels_order_idx" ON "_videos_v_rels" USING btree ("order");
    CREATE INDEX IF NOT EXISTS "_videos_v_rels_parent_idx" ON "_videos_v_rels" USING btree ("parent_id");
    CREATE INDEX IF NOT EXISTS "_videos_v_rels_path_idx" ON "_videos_v_rels" USING btree ("path");
    CREATE INDEX IF NOT EXISTS "_videos_v_rels_categories_id_idx" ON "_videos_v_rels" USING btree ("categories_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "categories_slug_idx" ON "categories" USING btree ("slug");
    CREATE INDEX IF NOT EXISTS "categories_cover_idx" ON "categories" USING btree ("cover_id");
    CREATE INDEX IF NOT EXISTS "categories_updated_at_idx" ON "categories" USING btree ("updated_at");
    CREATE INDEX IF NOT EXISTS "categories_created_at_idx" ON "categories" USING btree ("created_at");
    CREATE INDEX IF NOT EXISTS "categories__status_idx" ON "categories" USING btree ("_status");
    CREATE INDEX IF NOT EXISTS "_categories_v_parent_idx" ON "_categories_v" USING btree ("parent_id");
    CREATE INDEX IF NOT EXISTS "_categories_v_version_version_slug_idx" ON "_categories_v" USING btree ("version_slug");
    CREATE INDEX IF NOT EXISTS "_categories_v_version_version_cover_idx" ON "_categories_v" USING btree ("version_cover_id");
    CREATE INDEX IF NOT EXISTS "_categories_v_version_version_updated_at_idx" ON "_categories_v" USING btree ("version_updated_at");
    CREATE INDEX IF NOT EXISTS "_categories_v_version_version_created_at_idx" ON "_categories_v" USING btree ("version_created_at");
    CREATE INDEX IF NOT EXISTS "_categories_v_version_version__status_idx" ON "_categories_v" USING btree ("version__status");
    CREATE INDEX IF NOT EXISTS "_categories_v_created_at_idx" ON "_categories_v" USING btree ("created_at");
    CREATE INDEX IF NOT EXISTS "_categories_v_updated_at_idx" ON "_categories_v" USING btree ("updated_at");
    CREATE INDEX IF NOT EXISTS "_categories_v_latest_idx" ON "_categories_v" USING btree ("latest");
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_videos_id_idx" ON "payload_locked_documents_rels" USING btree ("videos_id");
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("categories_id");
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "roles_permissions" ALTER COLUMN "resource" TYPE varchar USING "resource"::text;
    ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_videos_fk";
    ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_categories_fk";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "videos_id";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "categories_id";
    DROP TABLE IF EXISTS "_categories_v" CASCADE;
    DROP TABLE IF EXISTS "_videos_v_rels" CASCADE;
    DROP TABLE IF EXISTS "_videos_v" CASCADE;
    DROP TABLE IF EXISTS "videos_rels" CASCADE;
    DROP TABLE IF EXISTS "categories" CASCADE;
    DROP TABLE IF EXISTS "videos" CASCADE;
    DROP TYPE IF EXISTS "public"."enum_roles_permissions_resource";
    DROP TYPE IF EXISTS "public"."enum__categories_v_version_status";
    DROP TYPE IF EXISTS "public"."enum_categories_status";
    DROP TYPE IF EXISTS "public"."enum__videos_v_version_status";
    DROP TYPE IF EXISTS "public"."enum__videos_v_version_thumbnail_status";
    DROP TYPE IF EXISTS "public"."enum_videos_status";
    DROP TYPE IF EXISTS "public"."enum_videos_thumbnail_status";
  `);
}
