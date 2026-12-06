import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_home_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__home_v_blocks_text_media_image_side" AS ENUM('left', 'right');
  CREATE TYPE "public"."enum__home_v_blocks_video_row_source" AS ENUM('category', 'selected');
  CREATE TYPE "public"."enum__home_v_blocks_programs_program_type" AS ENUM('events', 'campaigns', 'announcements', 'courses');
  CREATE TYPE "public"."enum__home_v_blocks_programs_selection" AS ENUM('upcoming', 'selected');
  CREATE TYPE "public"."enum__home_v_blocks_faq_placement" AS ENUM('general', 'courses', 'schools-partners', 'get-involved');
  CREATE TYPE "public"."enum__home_v_blocks_faq_selection" AS ENUM('placement', 'selected');
  CREATE TYPE "public"."enum__home_v_blocks_testimonials_selection" AS ENUM('all', 'selected');
  CREATE TYPE "public"."enum__home_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "_home_v_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"subheading" varchar,
  	"primary_link_label" varchar,
  	"primary_link_url" varchar,
  	"secondary_link_label" varchar,
  	"secondary_link_url" varchar,
  	"image_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_text_media" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"content" jsonb,
  	"image_id" integer,
  	"image_side" "enum__home_v_blocks_text_media_image_side" DEFAULT 'right',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_featured_video" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"video_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_video_row" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"source" "enum__home_v_blocks_video_row_source" DEFAULT 'category',
  	"category_id" integer,
  	"max_items" numeric DEFAULT 4,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_announcements" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"max_items" numeric DEFAULT 3,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_programs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"program_type" "enum__home_v_blocks_programs_program_type",
  	"selection" "enum__home_v_blocks_programs_selection" DEFAULT 'upcoming',
  	"max_items" numeric DEFAULT 3,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_faq_placement" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__home_v_blocks_faq_placement",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_home_v_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"selection" "enum__home_v_blocks_faq_selection" DEFAULT 'placement',
  	"max_items" numeric DEFAULT 8,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_testimonials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"selection" "enum__home_v_blocks_testimonials_selection" DEFAULT 'all',
  	"max_items" numeric DEFAULT 3,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_logo_strip" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"show_all" boolean DEFAULT true,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_schools_partners_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_schools_partners" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"description" varchar,
  	"link_label" varchar,
  	"link_url" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_newsletter_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"description" varchar,
  	"button_label" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_contact_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"description" varchar,
  	"button_label" varchar,
  	"success_message" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_coming_soon" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"description" varchar,
  	"show_waitlist" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_cta_banner" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"link_url" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_seo_meta_title" varchar,
  	"version_seo_meta_description" varchar,
  	"version_seo_share_image_id" integer,
  	"version__status" "enum__home_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_home_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"videos_id" integer,
  	"events_id" integer,
  	"campaigns_id" integer,
  	"announcements_id" integer,
  	"courses_id" integer,
  	"faq_id" integer,
  	"testimonials_id" integer,
  	"logos_id" integer
  );
  
  ALTER TABLE "home_blocks_hero" ALTER COLUMN "heading" DROP NOT NULL;
  ALTER TABLE "home_blocks_hero" ALTER COLUMN "subheading" DROP NOT NULL;
  ALTER TABLE "home_blocks_hero" ALTER COLUMN "primary_link_label" DROP NOT NULL;
  ALTER TABLE "home_blocks_hero" ALTER COLUMN "primary_link_url" DROP NOT NULL;
  ALTER TABLE "home_blocks_hero" ALTER COLUMN "secondary_link_label" DROP NOT NULL;
  ALTER TABLE "home_blocks_hero" ALTER COLUMN "secondary_link_url" DROP NOT NULL;
  ALTER TABLE "home_blocks_rich_text" ALTER COLUMN "content" DROP NOT NULL;
  ALTER TABLE "home_blocks_text_media" ALTER COLUMN "heading" DROP NOT NULL;
  ALTER TABLE "home_blocks_text_media" ALTER COLUMN "content" DROP NOT NULL;
  ALTER TABLE "home_blocks_text_media" ALTER COLUMN "image_side" DROP NOT NULL;
  ALTER TABLE "home_blocks_featured_video" ALTER COLUMN "video_id" DROP NOT NULL;
  ALTER TABLE "home_blocks_video_row" ALTER COLUMN "title" DROP NOT NULL;
  ALTER TABLE "home_blocks_video_row" ALTER COLUMN "source" DROP NOT NULL;
  ALTER TABLE "home_blocks_video_row" ALTER COLUMN "max_items" DROP NOT NULL;
  ALTER TABLE "home_blocks_announcements" ALTER COLUMN "max_items" DROP NOT NULL;
  ALTER TABLE "home_blocks_programs" ALTER COLUMN "program_type" DROP NOT NULL;
  ALTER TABLE "home_blocks_programs" ALTER COLUMN "selection" DROP NOT NULL;
  ALTER TABLE "home_blocks_programs" ALTER COLUMN "max_items" DROP NOT NULL;
  ALTER TABLE "home_blocks_faq" ALTER COLUMN "selection" DROP NOT NULL;
  ALTER TABLE "home_blocks_faq" ALTER COLUMN "max_items" DROP NOT NULL;
  ALTER TABLE "home_blocks_testimonials" ALTER COLUMN "selection" DROP NOT NULL;
  ALTER TABLE "home_blocks_testimonials" ALTER COLUMN "max_items" DROP NOT NULL;
  ALTER TABLE "home_blocks_schools_partners_benefits" ALTER COLUMN "title" DROP NOT NULL;
  ALTER TABLE "home_blocks_schools_partners_benefits" ALTER COLUMN "text" DROP NOT NULL;
  ALTER TABLE "home_blocks_schools_partners" ALTER COLUMN "heading" DROP NOT NULL;
  ALTER TABLE "home_blocks_schools_partners" ALTER COLUMN "description" DROP NOT NULL;
  ALTER TABLE "home_blocks_schools_partners" ALTER COLUMN "link_label" DROP NOT NULL;
  ALTER TABLE "home_blocks_schools_partners" ALTER COLUMN "link_url" DROP NOT NULL;
  ALTER TABLE "home_blocks_newsletter_cta" ALTER COLUMN "heading" DROP NOT NULL;
  ALTER TABLE "home_blocks_newsletter_cta" ALTER COLUMN "description" DROP NOT NULL;
  ALTER TABLE "home_blocks_newsletter_cta" ALTER COLUMN "button_label" DROP NOT NULL;
  ALTER TABLE "home_blocks_contact_form" ALTER COLUMN "heading" DROP NOT NULL;
  ALTER TABLE "home_blocks_contact_form" ALTER COLUMN "description" DROP NOT NULL;
  ALTER TABLE "home_blocks_contact_form" ALTER COLUMN "button_label" DROP NOT NULL;
  ALTER TABLE "home_blocks_contact_form" ALTER COLUMN "success_message" DROP NOT NULL;
  ALTER TABLE "home_blocks_coming_soon" ALTER COLUMN "heading" DROP NOT NULL;
  ALTER TABLE "home_blocks_coming_soon" ALTER COLUMN "description" DROP NOT NULL;
  ALTER TABLE "home_blocks_cta_banner" ALTER COLUMN "heading" DROP NOT NULL;
  ALTER TABLE "home_blocks_cta_banner" ALTER COLUMN "text" DROP NOT NULL;
  ALTER TABLE "home_blocks_cta_banner" ALTER COLUMN "link_label" DROP NOT NULL;
  ALTER TABLE "home_blocks_cta_banner" ALTER COLUMN "link_url" DROP NOT NULL;
  ALTER TABLE "videos" ADD COLUMN "featured" boolean DEFAULT false;
  ALTER TABLE "_videos_v" ADD COLUMN "version_featured" boolean DEFAULT false;
  ALTER TABLE "home" ADD COLUMN "_status" "enum_home_status" DEFAULT 'draft';
  ALTER TABLE "_home_v_blocks_hero" ADD CONSTRAINT "_home_v_blocks_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_hero" ADD CONSTRAINT "_home_v_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_rich_text" ADD CONSTRAINT "_home_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_text_media" ADD CONSTRAINT "_home_v_blocks_text_media_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_text_media" ADD CONSTRAINT "_home_v_blocks_text_media_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_featured_video" ADD CONSTRAINT "_home_v_blocks_featured_video_video_id_videos_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_featured_video" ADD CONSTRAINT "_home_v_blocks_featured_video_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_video_row" ADD CONSTRAINT "_home_v_blocks_video_row_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_video_row" ADD CONSTRAINT "_home_v_blocks_video_row_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_announcements" ADD CONSTRAINT "_home_v_blocks_announcements_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_programs" ADD CONSTRAINT "_home_v_blocks_programs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_faq_placement" ADD CONSTRAINT "_home_v_blocks_faq_placement_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_home_v_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_faq" ADD CONSTRAINT "_home_v_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_testimonials" ADD CONSTRAINT "_home_v_blocks_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_logo_strip" ADD CONSTRAINT "_home_v_blocks_logo_strip_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_schools_partners_benefits" ADD CONSTRAINT "_home_v_blocks_schools_partners_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v_blocks_schools_partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_schools_partners" ADD CONSTRAINT "_home_v_blocks_schools_partners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_newsletter_cta" ADD CONSTRAINT "_home_v_blocks_newsletter_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_contact_form" ADD CONSTRAINT "_home_v_blocks_contact_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_coming_soon" ADD CONSTRAINT "_home_v_blocks_coming_soon_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_cta_banner" ADD CONSTRAINT "_home_v_blocks_cta_banner_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v" ADD CONSTRAINT "_home_v_version_seo_share_image_id_media_id_fk" FOREIGN KEY ("version_seo_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_videos_fk" FOREIGN KEY ("videos_id") REFERENCES "public"."videos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_campaigns_fk" FOREIGN KEY ("campaigns_id") REFERENCES "public"."campaigns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_announcements_fk" FOREIGN KEY ("announcements_id") REFERENCES "public"."announcements"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_faq_fk" FOREIGN KEY ("faq_id") REFERENCES "public"."faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_logos_fk" FOREIGN KEY ("logos_id") REFERENCES "public"."logos"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "_home_v_blocks_hero_order_idx" ON "_home_v_blocks_hero" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_hero_parent_id_idx" ON "_home_v_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_hero_path_idx" ON "_home_v_blocks_hero" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_hero_image_idx" ON "_home_v_blocks_hero" USING btree ("image_id");
  CREATE INDEX "_home_v_blocks_rich_text_order_idx" ON "_home_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_rich_text_parent_id_idx" ON "_home_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_rich_text_path_idx" ON "_home_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_text_media_order_idx" ON "_home_v_blocks_text_media" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_text_media_parent_id_idx" ON "_home_v_blocks_text_media" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_text_media_path_idx" ON "_home_v_blocks_text_media" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_text_media_image_idx" ON "_home_v_blocks_text_media" USING btree ("image_id");
  CREATE INDEX "_home_v_blocks_featured_video_order_idx" ON "_home_v_blocks_featured_video" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_featured_video_parent_id_idx" ON "_home_v_blocks_featured_video" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_featured_video_path_idx" ON "_home_v_blocks_featured_video" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_featured_video_video_idx" ON "_home_v_blocks_featured_video" USING btree ("video_id");
  CREATE INDEX "_home_v_blocks_video_row_order_idx" ON "_home_v_blocks_video_row" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_video_row_parent_id_idx" ON "_home_v_blocks_video_row" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_video_row_path_idx" ON "_home_v_blocks_video_row" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_video_row_category_idx" ON "_home_v_blocks_video_row" USING btree ("category_id");
  CREATE INDEX "_home_v_blocks_announcements_order_idx" ON "_home_v_blocks_announcements" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_announcements_parent_id_idx" ON "_home_v_blocks_announcements" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_announcements_path_idx" ON "_home_v_blocks_announcements" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_programs_order_idx" ON "_home_v_blocks_programs" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_programs_parent_id_idx" ON "_home_v_blocks_programs" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_programs_path_idx" ON "_home_v_blocks_programs" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_faq_placement_order_idx" ON "_home_v_blocks_faq_placement" USING btree ("order");
  CREATE INDEX "_home_v_blocks_faq_placement_parent_idx" ON "_home_v_blocks_faq_placement" USING btree ("parent_id");
  CREATE INDEX "_home_v_blocks_faq_order_idx" ON "_home_v_blocks_faq" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_faq_parent_id_idx" ON "_home_v_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_faq_path_idx" ON "_home_v_blocks_faq" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_testimonials_order_idx" ON "_home_v_blocks_testimonials" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_testimonials_parent_id_idx" ON "_home_v_blocks_testimonials" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_testimonials_path_idx" ON "_home_v_blocks_testimonials" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_logo_strip_order_idx" ON "_home_v_blocks_logo_strip" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_logo_strip_parent_id_idx" ON "_home_v_blocks_logo_strip" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_logo_strip_path_idx" ON "_home_v_blocks_logo_strip" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_schools_partners_benefits_order_idx" ON "_home_v_blocks_schools_partners_benefits" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_schools_partners_benefits_parent_id_idx" ON "_home_v_blocks_schools_partners_benefits" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_schools_partners_order_idx" ON "_home_v_blocks_schools_partners" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_schools_partners_parent_id_idx" ON "_home_v_blocks_schools_partners" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_schools_partners_path_idx" ON "_home_v_blocks_schools_partners" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_newsletter_cta_order_idx" ON "_home_v_blocks_newsletter_cta" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_newsletter_cta_parent_id_idx" ON "_home_v_blocks_newsletter_cta" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_newsletter_cta_path_idx" ON "_home_v_blocks_newsletter_cta" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_contact_form_order_idx" ON "_home_v_blocks_contact_form" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_contact_form_parent_id_idx" ON "_home_v_blocks_contact_form" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_contact_form_path_idx" ON "_home_v_blocks_contact_form" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_coming_soon_order_idx" ON "_home_v_blocks_coming_soon" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_coming_soon_parent_id_idx" ON "_home_v_blocks_coming_soon" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_coming_soon_path_idx" ON "_home_v_blocks_coming_soon" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_cta_banner_order_idx" ON "_home_v_blocks_cta_banner" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_cta_banner_parent_id_idx" ON "_home_v_blocks_cta_banner" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_cta_banner_path_idx" ON "_home_v_blocks_cta_banner" USING btree ("_path");
  CREATE INDEX "_home_v_version_seo_version_seo_share_image_idx" ON "_home_v" USING btree ("version_seo_share_image_id");
  CREATE INDEX "_home_v_version_version__status_idx" ON "_home_v" USING btree ("version__status");
  CREATE INDEX "_home_v_created_at_idx" ON "_home_v" USING btree ("created_at");
  CREATE INDEX "_home_v_updated_at_idx" ON "_home_v" USING btree ("updated_at");
  CREATE INDEX "_home_v_latest_idx" ON "_home_v" USING btree ("latest");
  CREATE INDEX "_home_v_rels_order_idx" ON "_home_v_rels" USING btree ("order");
  CREATE INDEX "_home_v_rels_parent_idx" ON "_home_v_rels" USING btree ("parent_id");
  CREATE INDEX "_home_v_rels_path_idx" ON "_home_v_rels" USING btree ("path");
  CREATE INDEX "_home_v_rels_videos_id_idx" ON "_home_v_rels" USING btree ("videos_id");
  CREATE INDEX "_home_v_rels_events_id_idx" ON "_home_v_rels" USING btree ("events_id");
  CREATE INDEX "_home_v_rels_campaigns_id_idx" ON "_home_v_rels" USING btree ("campaigns_id");
  CREATE INDEX "_home_v_rels_announcements_id_idx" ON "_home_v_rels" USING btree ("announcements_id");
  CREATE INDEX "_home_v_rels_courses_id_idx" ON "_home_v_rels" USING btree ("courses_id");
  CREATE INDEX "_home_v_rels_faq_id_idx" ON "_home_v_rels" USING btree ("faq_id");
  CREATE INDEX "_home_v_rels_testimonials_id_idx" ON "_home_v_rels" USING btree ("testimonials_id");
  CREATE INDEX "_home_v_rels_logos_id_idx" ON "_home_v_rels" USING btree ("logos_id");
  CREATE INDEX "home__status_idx" ON "home" USING btree ("_status");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "_home_v_blocks_hero" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_rich_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_text_media" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_featured_video" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_video_row" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_announcements" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_programs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_faq_placement" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_faq" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_testimonials" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_logo_strip" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_schools_partners_benefits" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_schools_partners" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_newsletter_cta" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_contact_form" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_coming_soon" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_cta_banner" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "_home_v_blocks_hero" CASCADE;
  DROP TABLE "_home_v_blocks_rich_text" CASCADE;
  DROP TABLE "_home_v_blocks_text_media" CASCADE;
  DROP TABLE "_home_v_blocks_featured_video" CASCADE;
  DROP TABLE "_home_v_blocks_video_row" CASCADE;
  DROP TABLE "_home_v_blocks_announcements" CASCADE;
  DROP TABLE "_home_v_blocks_programs" CASCADE;
  DROP TABLE "_home_v_blocks_faq_placement" CASCADE;
  DROP TABLE "_home_v_blocks_faq" CASCADE;
  DROP TABLE "_home_v_blocks_testimonials" CASCADE;
  DROP TABLE "_home_v_blocks_logo_strip" CASCADE;
  DROP TABLE "_home_v_blocks_schools_partners_benefits" CASCADE;
  DROP TABLE "_home_v_blocks_schools_partners" CASCADE;
  DROP TABLE "_home_v_blocks_newsletter_cta" CASCADE;
  DROP TABLE "_home_v_blocks_contact_form" CASCADE;
  DROP TABLE "_home_v_blocks_coming_soon" CASCADE;
  DROP TABLE "_home_v_blocks_cta_banner" CASCADE;
  DROP TABLE "_home_v" CASCADE;
  DROP TABLE "_home_v_rels" CASCADE;
  DROP INDEX "home__status_idx";
  ALTER TABLE "home_blocks_hero" ALTER COLUMN "heading" SET NOT NULL;
  ALTER TABLE "home_blocks_hero" ALTER COLUMN "subheading" SET NOT NULL;
  ALTER TABLE "home_blocks_hero" ALTER COLUMN "primary_link_label" SET NOT NULL;
  ALTER TABLE "home_blocks_hero" ALTER COLUMN "primary_link_url" SET NOT NULL;
  ALTER TABLE "home_blocks_hero" ALTER COLUMN "secondary_link_label" SET NOT NULL;
  ALTER TABLE "home_blocks_hero" ALTER COLUMN "secondary_link_url" SET NOT NULL;
  ALTER TABLE "home_blocks_rich_text" ALTER COLUMN "content" SET NOT NULL;
  ALTER TABLE "home_blocks_text_media" ALTER COLUMN "heading" SET NOT NULL;
  ALTER TABLE "home_blocks_text_media" ALTER COLUMN "content" SET NOT NULL;
  ALTER TABLE "home_blocks_text_media" ALTER COLUMN "image_side" SET NOT NULL;
  ALTER TABLE "home_blocks_featured_video" ALTER COLUMN "video_id" SET NOT NULL;
  ALTER TABLE "home_blocks_video_row" ALTER COLUMN "title" SET NOT NULL;
  ALTER TABLE "home_blocks_video_row" ALTER COLUMN "source" SET NOT NULL;
  ALTER TABLE "home_blocks_video_row" ALTER COLUMN "max_items" SET NOT NULL;
  ALTER TABLE "home_blocks_announcements" ALTER COLUMN "max_items" SET NOT NULL;
  ALTER TABLE "home_blocks_programs" ALTER COLUMN "program_type" SET NOT NULL;
  ALTER TABLE "home_blocks_programs" ALTER COLUMN "selection" SET NOT NULL;
  ALTER TABLE "home_blocks_programs" ALTER COLUMN "max_items" SET NOT NULL;
  ALTER TABLE "home_blocks_faq" ALTER COLUMN "selection" SET NOT NULL;
  ALTER TABLE "home_blocks_faq" ALTER COLUMN "max_items" SET NOT NULL;
  ALTER TABLE "home_blocks_testimonials" ALTER COLUMN "selection" SET NOT NULL;
  ALTER TABLE "home_blocks_testimonials" ALTER COLUMN "max_items" SET NOT NULL;
  ALTER TABLE "home_blocks_schools_partners_benefits" ALTER COLUMN "title" SET NOT NULL;
  ALTER TABLE "home_blocks_schools_partners_benefits" ALTER COLUMN "text" SET NOT NULL;
  ALTER TABLE "home_blocks_schools_partners" ALTER COLUMN "heading" SET NOT NULL;
  ALTER TABLE "home_blocks_schools_partners" ALTER COLUMN "description" SET NOT NULL;
  ALTER TABLE "home_blocks_schools_partners" ALTER COLUMN "link_label" SET NOT NULL;
  ALTER TABLE "home_blocks_schools_partners" ALTER COLUMN "link_url" SET NOT NULL;
  ALTER TABLE "home_blocks_newsletter_cta" ALTER COLUMN "heading" SET NOT NULL;
  ALTER TABLE "home_blocks_newsletter_cta" ALTER COLUMN "description" SET NOT NULL;
  ALTER TABLE "home_blocks_newsletter_cta" ALTER COLUMN "button_label" SET NOT NULL;
  ALTER TABLE "home_blocks_contact_form" ALTER COLUMN "heading" SET NOT NULL;
  ALTER TABLE "home_blocks_contact_form" ALTER COLUMN "description" SET NOT NULL;
  ALTER TABLE "home_blocks_contact_form" ALTER COLUMN "button_label" SET NOT NULL;
  ALTER TABLE "home_blocks_contact_form" ALTER COLUMN "success_message" SET NOT NULL;
  ALTER TABLE "home_blocks_coming_soon" ALTER COLUMN "heading" SET NOT NULL;
  ALTER TABLE "home_blocks_coming_soon" ALTER COLUMN "description" SET NOT NULL;
  ALTER TABLE "home_blocks_cta_banner" ALTER COLUMN "heading" SET NOT NULL;
  ALTER TABLE "home_blocks_cta_banner" ALTER COLUMN "text" SET NOT NULL;
  ALTER TABLE "home_blocks_cta_banner" ALTER COLUMN "link_label" SET NOT NULL;
  ALTER TABLE "home_blocks_cta_banner" ALTER COLUMN "link_url" SET NOT NULL;
  ALTER TABLE "videos" DROP COLUMN "featured";
  ALTER TABLE "_videos_v" DROP COLUMN "version_featured";
  ALTER TABLE "home" DROP COLUMN "_status";
  DROP TYPE "public"."enum_home_status";
  DROP TYPE "public"."enum__home_v_blocks_text_media_image_side";
  DROP TYPE "public"."enum__home_v_blocks_video_row_source";
  DROP TYPE "public"."enum__home_v_blocks_programs_program_type";
  DROP TYPE "public"."enum__home_v_blocks_programs_selection";
  DROP TYPE "public"."enum__home_v_blocks_faq_placement";
  DROP TYPE "public"."enum__home_v_blocks_faq_selection";
  DROP TYPE "public"."enum__home_v_blocks_testimonials_selection";
  DROP TYPE "public"."enum__home_v_version_status";`)
}
