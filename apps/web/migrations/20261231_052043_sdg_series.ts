import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_categories_series_full_series_source" AS ENUM('episode', 'url', 'upload');
  CREATE TYPE "public"."enum_categories_series_layout" AS ENUM('episodes', 'goals');
  CREATE TYPE "public"."enum__categories_v_version_series_full_series_source" AS ENUM('episode', 'url', 'upload');
  CREATE TYPE "public"."enum__categories_v_version_series_layout" AS ENUM('episodes', 'goals');
  CREATE TYPE "public"."enum_sdg_goals_videos_source" AS ENUM('episode', 'url', 'upload');
  CREATE TYPE "public"."enum_sdg_goals_more_video_source" AS ENUM('episode', 'url', 'upload');
  ALTER TYPE "public"."enum_roles_permissions_resource" ADD VALUE 'sdg-goals' BEFORE 'siteSettings';
  CREATE TABLE "categories_series_full_series" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"source" "enum_categories_series_full_series_source" DEFAULT 'episode',
  	"episode_id" integer,
  	"url" varchar,
  	"file_id" integer,
  	"title" varchar,
  	"picture_id" integer
  );
  
  CREATE TABLE "_categories_v_version_series_full_series" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"source" "enum__categories_v_version_series_full_series_source" DEFAULT 'episode',
  	"episode_id" integer,
  	"url" varchar,
  	"file_id" integer,
  	"title" varchar,
  	"picture_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "sdg_goals_videos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"source" "enum_sdg_goals_videos_source" DEFAULT 'episode',
  	"episode_id" integer,
  	"url" varchar,
  	"file_id" integer,
  	"title" varchar,
  	"picture_id" integer
  );
  
  CREATE TABLE "sdg_goals_activities" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "sdg_goals_quizzes_questions_answers" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL,
  	"correct" boolean
  );
  
  CREATE TABLE "sdg_goals_quizzes_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"why" varchar
  );
  
  CREATE TABLE "sdg_goals_quizzes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL
  );
  
  CREATE TABLE "sdg_goals_more_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "sdg_goals_related" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "sdg_goals" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"number" numeric NOT NULL,
  	"name" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"description" varchar,
  	"more_text" jsonb,
  	"more_video_show" boolean,
  	"more_video_source" "enum_sdg_goals_more_video_source" DEFAULT 'episode',
  	"more_video_episode_id" integer,
  	"more_video_url" varchar,
  	"more_video_file_id" integer,
  	"more_video_title" varchar,
  	"more_video_picture_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "categories" ADD COLUMN "series_layout" "enum_categories_series_layout" DEFAULT 'episodes';
  ALTER TABLE "categories" ADD COLUMN "series_full_series_picture_id" integer;
  ALTER TABLE "categories" ADD COLUMN "series_full_series_button" varchar;
  ALTER TABLE "categories" ADD COLUMN "series_full_series_title" varchar;
  ALTER TABLE "categories" ADD COLUMN "series_full_series_note" varchar;
  ALTER TABLE "categories" ADD COLUMN "series_eyebrow" varchar;
  ALTER TABLE "categories" ADD COLUMN "series_goals_eyebrow" varchar;
  ALTER TABLE "categories" ADD COLUMN "series_goals_heading" varchar;
  ALTER TABLE "categories" ADD COLUMN "series_goals_intro" varchar;
  ALTER TABLE "categories" ADD COLUMN "series_coming_soon" varchar;
  ALTER TABLE "categories" ADD COLUMN "series_watch_heading" varchar;
  ALTER TABLE "categories" ADD COLUMN "series_activities_heading" varchar;
  ALTER TABLE "categories" ADD COLUMN "series_quizzes_heading" varchar;
  ALTER TABLE "categories" ADD COLUMN "series_more_heading" varchar;
  ALTER TABLE "categories" ADD COLUMN "series_related_heading" varchar;
  ALTER TABLE "categories" ADD COLUMN "series_sign_up_nudge" varchar;
  ALTER TABLE "categories" ADD COLUMN "series_sign_up_title" varchar;
  ALTER TABLE "categories" ADD COLUMN "series_sign_up_text" varchar;
  ALTER TABLE "categories" ADD COLUMN "series_sign_up_button" varchar;
  ALTER TABLE "categories" ADD COLUMN "series_log_in_label" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_layout" "enum__categories_v_version_series_layout" DEFAULT 'episodes';
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_full_series_picture_id" integer;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_full_series_button" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_full_series_title" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_full_series_note" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_eyebrow" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_goals_eyebrow" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_goals_heading" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_goals_intro" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_coming_soon" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_watch_heading" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_activities_heading" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_quizzes_heading" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_more_heading" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_related_heading" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_sign_up_nudge" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_sign_up_title" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_sign_up_text" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_sign_up_button" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_log_in_label" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "sdg_goals_id" integer;
  ALTER TABLE "categories_series_full_series" ADD CONSTRAINT "categories_series_full_series_episode_id_videos_id_fk" FOREIGN KEY ("episode_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "categories_series_full_series" ADD CONSTRAINT "categories_series_full_series_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "categories_series_full_series" ADD CONSTRAINT "categories_series_full_series_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "categories_series_full_series" ADD CONSTRAINT "categories_series_full_series_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_categories_v_version_series_full_series" ADD CONSTRAINT "_categories_v_version_series_full_series_episode_id_videos_id_fk" FOREIGN KEY ("episode_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_categories_v_version_series_full_series" ADD CONSTRAINT "_categories_v_version_series_full_series_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_categories_v_version_series_full_series" ADD CONSTRAINT "_categories_v_version_series_full_series_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_categories_v_version_series_full_series" ADD CONSTRAINT "_categories_v_version_series_full_series_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_categories_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sdg_goals_videos" ADD CONSTRAINT "sdg_goals_videos_episode_id_videos_id_fk" FOREIGN KEY ("episode_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "sdg_goals_videos" ADD CONSTRAINT "sdg_goals_videos_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "sdg_goals_videos" ADD CONSTRAINT "sdg_goals_videos_picture_id_media_id_fk" FOREIGN KEY ("picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "sdg_goals_videos" ADD CONSTRAINT "sdg_goals_videos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sdg_goals"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sdg_goals_activities" ADD CONSTRAINT "sdg_goals_activities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sdg_goals"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sdg_goals_quizzes_questions_answers" ADD CONSTRAINT "sdg_goals_quizzes_questions_answers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sdg_goals_quizzes_questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sdg_goals_quizzes_questions" ADD CONSTRAINT "sdg_goals_quizzes_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sdg_goals_quizzes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sdg_goals_quizzes" ADD CONSTRAINT "sdg_goals_quizzes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sdg_goals"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sdg_goals_more_links" ADD CONSTRAINT "sdg_goals_more_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sdg_goals"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sdg_goals_related" ADD CONSTRAINT "sdg_goals_related_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sdg_goals"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sdg_goals" ADD CONSTRAINT "sdg_goals_more_video_episode_id_videos_id_fk" FOREIGN KEY ("more_video_episode_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "sdg_goals" ADD CONSTRAINT "sdg_goals_more_video_file_id_media_id_fk" FOREIGN KEY ("more_video_file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "sdg_goals" ADD CONSTRAINT "sdg_goals_more_video_picture_id_media_id_fk" FOREIGN KEY ("more_video_picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "categories_series_full_series_order_idx" ON "categories_series_full_series" USING btree ("_order");
  CREATE INDEX "categories_series_full_series_parent_id_idx" ON "categories_series_full_series" USING btree ("_parent_id");
  CREATE INDEX "categories_series_full_series_episode_idx" ON "categories_series_full_series" USING btree ("episode_id");
  CREATE INDEX "categories_series_full_series_file_idx" ON "categories_series_full_series" USING btree ("file_id");
  CREATE INDEX "categories_series_full_series_picture_idx" ON "categories_series_full_series" USING btree ("picture_id");
  CREATE INDEX "_categories_v_version_series_full_series_order_idx" ON "_categories_v_version_series_full_series" USING btree ("_order");
  CREATE INDEX "_categories_v_version_series_full_series_parent_id_idx" ON "_categories_v_version_series_full_series" USING btree ("_parent_id");
  CREATE INDEX "_categories_v_version_series_full_series_episode_idx" ON "_categories_v_version_series_full_series" USING btree ("episode_id");
  CREATE INDEX "_categories_v_version_series_full_series_file_idx" ON "_categories_v_version_series_full_series" USING btree ("file_id");
  CREATE INDEX "_categories_v_version_series_full_series_picture_idx" ON "_categories_v_version_series_full_series" USING btree ("picture_id");
  CREATE INDEX "sdg_goals_videos_order_idx" ON "sdg_goals_videos" USING btree ("_order");
  CREATE INDEX "sdg_goals_videos_parent_id_idx" ON "sdg_goals_videos" USING btree ("_parent_id");
  CREATE INDEX "sdg_goals_videos_episode_idx" ON "sdg_goals_videos" USING btree ("episode_id");
  CREATE INDEX "sdg_goals_videos_file_idx" ON "sdg_goals_videos" USING btree ("file_id");
  CREATE INDEX "sdg_goals_videos_picture_idx" ON "sdg_goals_videos" USING btree ("picture_id");
  CREATE INDEX "sdg_goals_activities_order_idx" ON "sdg_goals_activities" USING btree ("_order");
  CREATE INDEX "sdg_goals_activities_parent_id_idx" ON "sdg_goals_activities" USING btree ("_parent_id");
  CREATE INDEX "sdg_goals_quizzes_questions_answers_order_idx" ON "sdg_goals_quizzes_questions_answers" USING btree ("_order");
  CREATE INDEX "sdg_goals_quizzes_questions_answers_parent_id_idx" ON "sdg_goals_quizzes_questions_answers" USING btree ("_parent_id");
  CREATE INDEX "sdg_goals_quizzes_questions_order_idx" ON "sdg_goals_quizzes_questions" USING btree ("_order");
  CREATE INDEX "sdg_goals_quizzes_questions_parent_id_idx" ON "sdg_goals_quizzes_questions" USING btree ("_parent_id");
  CREATE INDEX "sdg_goals_quizzes_order_idx" ON "sdg_goals_quizzes" USING btree ("_order");
  CREATE INDEX "sdg_goals_quizzes_parent_id_idx" ON "sdg_goals_quizzes" USING btree ("_parent_id");
  CREATE INDEX "sdg_goals_more_links_order_idx" ON "sdg_goals_more_links" USING btree ("_order");
  CREATE INDEX "sdg_goals_more_links_parent_id_idx" ON "sdg_goals_more_links" USING btree ("_parent_id");
  CREATE INDEX "sdg_goals_related_order_idx" ON "sdg_goals_related" USING btree ("_order");
  CREATE INDEX "sdg_goals_related_parent_id_idx" ON "sdg_goals_related" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "sdg_goals_number_idx" ON "sdg_goals" USING btree ("number");
  CREATE UNIQUE INDEX "sdg_goals_slug_idx" ON "sdg_goals" USING btree ("slug");
  CREATE INDEX "sdg_goals_more_video_more_video_episode_idx" ON "sdg_goals" USING btree ("more_video_episode_id");
  CREATE INDEX "sdg_goals_more_video_more_video_file_idx" ON "sdg_goals" USING btree ("more_video_file_id");
  CREATE INDEX "sdg_goals_more_video_more_video_picture_idx" ON "sdg_goals" USING btree ("more_video_picture_id");
  CREATE INDEX "sdg_goals_updated_at_idx" ON "sdg_goals" USING btree ("updated_at");
  CREATE INDEX "sdg_goals_created_at_idx" ON "sdg_goals" USING btree ("created_at");
  ALTER TABLE "categories" ADD CONSTRAINT "categories_series_full_series_picture_id_media_id_fk" FOREIGN KEY ("series_full_series_picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_categories_v" ADD CONSTRAINT "_categories_v_version_series_full_series_picture_id_media_id_fk" FOREIGN KEY ("version_series_full_series_picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_sdg_goals_fk" FOREIGN KEY ("sdg_goals_id") REFERENCES "public"."sdg_goals"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "categories_series_series_full_series_picture_idx" ON "categories" USING btree ("series_full_series_picture_id");
  CREATE INDEX "_categories_v_version_series_version_series_full_series__idx" ON "_categories_v" USING btree ("version_series_full_series_picture_id");
  CREATE INDEX "payload_locked_documents_rels_sdg_goals_id_idx" ON "payload_locked_documents_rels" USING btree ("sdg_goals_id");
  -- All 17 goals, ready for content in /admin → SDG goals.
  INSERT INTO "sdg_goals" ("number", "name", "slug") VALUES
    (1, 'No Poverty', 'no-poverty'),
    (2, 'Zero Hunger', 'zero-hunger'),
    (3, 'Good Health and Well-being', 'good-health-and-well-being'),
    (4, 'Quality Education', 'quality-education'),
    (5, 'Gender Equality', 'gender-equality'),
    (6, 'Clean Water and Sanitation', 'clean-water-and-sanitation'),
    (7, 'Affordable and Clean Energy', 'affordable-and-clean-energy'),
    (8, 'Decent Work and Economic Growth', 'decent-work-and-economic-growth'),
    (9, 'Industry, Innovation and Infrastructure', 'industry-innovation-and-infrastructure'),
    (10, 'Reduced Inequalities', 'reduced-inequalities'),
    (11, 'Sustainable Cities and Communities', 'sustainable-cities-and-communities'),
    (12, 'Responsible Consumption and Production', 'responsible-consumption-and-production'),
    (13, 'Climate Action', 'climate-action'),
    (14, 'Life Below Water', 'life-below-water'),
    (15, 'Life on Land', 'life-on-land'),
    (16, 'Peace, Justice and Strong Institutions', 'peace-justice-and-strong-institutions'),
    (17, 'Partnerships for the Goals', 'partnerships-for-the-goals')
  ON CONFLICT DO NOTHING;
  -- The SDG Series subject opens with the goals layout.
  UPDATE "categories" SET "series_layout" = 'goals' WHERE ("name" ILIKE '%sustainable development goal%' OR "slug" = 'TerraLearn-animated-stories');
  UPDATE "_categories_v" SET "version_series_layout" = 'goals'
    WHERE "latest" = true AND "parent_id" IN (SELECT "id" FROM "categories" WHERE ("name" ILIKE '%sustainable development goal%' OR "slug" = 'TerraLearn-animated-stories'));`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "categories_series_full_series" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_categories_v_version_series_full_series" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sdg_goals_videos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sdg_goals_activities" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sdg_goals_quizzes_questions_answers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sdg_goals_quizzes_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sdg_goals_quizzes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sdg_goals_more_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sdg_goals_related" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sdg_goals" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "categories_series_full_series" CASCADE;
  DROP TABLE "_categories_v_version_series_full_series" CASCADE;
  DROP TABLE "sdg_goals_videos" CASCADE;
  DROP TABLE "sdg_goals_activities" CASCADE;
  DROP TABLE "sdg_goals_quizzes_questions_answers" CASCADE;
  DROP TABLE "sdg_goals_quizzes_questions" CASCADE;
  DROP TABLE "sdg_goals_quizzes" CASCADE;
  DROP TABLE "sdg_goals_more_links" CASCADE;
  DROP TABLE "sdg_goals_related" CASCADE;
  DROP TABLE "sdg_goals" CASCADE;
  ALTER TABLE "categories" DROP CONSTRAINT "categories_series_full_series_picture_id_media_id_fk";
  
  ALTER TABLE "_categories_v" DROP CONSTRAINT "_categories_v_version_series_full_series_picture_id_media_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_sdg_goals_fk";
  
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE text;
  DROP TYPE "public"."enum_roles_permissions_resource";
  CREATE TYPE "public"."enum_roles_permissions_resource" AS ENUM('aboutPage', 'announcements', 'demoPage', 'broadcast-deliveries', 'broadcasts', 'campaigns', 'categories', 'courses', 'email-preferences', 'events', 'faq', 'faqsPage', 'footer', 'homePage', 'home', 'inquiries', 'learnerHome', 'libraryPage', 'logos', 'media', 'navigation', 'pages', 'partnerPage', 'pricingPage', 'schoolsPage', 'siteSettings', 'subscribers', 'testimonials', 'videos', 'waitlist');
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE "public"."enum_roles_permissions_resource" USING "resource"::"public"."enum_roles_permissions_resource";
  DROP INDEX "categories_series_series_full_series_picture_idx";
  DROP INDEX "_categories_v_version_series_version_series_full_series__idx";
  DROP INDEX "payload_locked_documents_rels_sdg_goals_id_idx";
  ALTER TABLE "categories" DROP COLUMN "series_layout";
  ALTER TABLE "categories" DROP COLUMN "series_full_series_picture_id";
  ALTER TABLE "categories" DROP COLUMN "series_full_series_button";
  ALTER TABLE "categories" DROP COLUMN "series_full_series_title";
  ALTER TABLE "categories" DROP COLUMN "series_full_series_note";
  ALTER TABLE "categories" DROP COLUMN "series_eyebrow";
  ALTER TABLE "categories" DROP COLUMN "series_goals_eyebrow";
  ALTER TABLE "categories" DROP COLUMN "series_goals_heading";
  ALTER TABLE "categories" DROP COLUMN "series_goals_intro";
  ALTER TABLE "categories" DROP COLUMN "series_coming_soon";
  ALTER TABLE "categories" DROP COLUMN "series_watch_heading";
  ALTER TABLE "categories" DROP COLUMN "series_activities_heading";
  ALTER TABLE "categories" DROP COLUMN "series_quizzes_heading";
  ALTER TABLE "categories" DROP COLUMN "series_more_heading";
  ALTER TABLE "categories" DROP COLUMN "series_related_heading";
  ALTER TABLE "categories" DROP COLUMN "series_sign_up_nudge";
  ALTER TABLE "categories" DROP COLUMN "series_sign_up_title";
  ALTER TABLE "categories" DROP COLUMN "series_sign_up_text";
  ALTER TABLE "categories" DROP COLUMN "series_sign_up_button";
  ALTER TABLE "categories" DROP COLUMN "series_log_in_label";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_layout";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_full_series_picture_id";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_full_series_button";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_full_series_title";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_full_series_note";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_eyebrow";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_goals_eyebrow";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_goals_heading";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_goals_intro";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_coming_soon";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_watch_heading";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_activities_heading";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_quizzes_heading";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_more_heading";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_related_heading";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_sign_up_nudge";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_sign_up_title";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_sign_up_text";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_sign_up_button";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_log_in_label";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "sdg_goals_id";
  DROP TYPE "public"."enum_categories_series_full_series_source";
  DROP TYPE "public"."enum_categories_series_layout";
  DROP TYPE "public"."enum__categories_v_version_series_full_series_source";
  DROP TYPE "public"."enum__categories_v_version_series_layout";
  DROP TYPE "public"."enum_sdg_goals_videos_source";
  DROP TYPE "public"."enum_sdg_goals_more_video_source";`)
}
