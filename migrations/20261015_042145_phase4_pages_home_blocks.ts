import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_text_media_image_side" AS ENUM('left', 'right');
  CREATE TYPE "public"."enum_pages_blocks_video_row_source" AS ENUM('category', 'selected');
  CREATE TYPE "public"."enum_pages_blocks_programs_program_type" AS ENUM('events', 'campaigns', 'announcements', 'courses');
  CREATE TYPE "public"."enum_pages_blocks_programs_selection" AS ENUM('upcoming', 'selected');
  CREATE TYPE "public"."enum_pages_blocks_faq_placement" AS ENUM('general', 'courses', 'schools-partners', 'get-involved');
  CREATE TYPE "public"."enum_pages_blocks_faq_selection" AS ENUM('placement', 'selected');
  CREATE TYPE "public"."enum_pages_blocks_testimonials_selection" AS ENUM('all', 'selected');
  CREATE TYPE "public"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_blocks_text_media_image_side" AS ENUM('left', 'right');
  CREATE TYPE "public"."enum__pages_v_blocks_video_row_source" AS ENUM('category', 'selected');
  CREATE TYPE "public"."enum__pages_v_blocks_programs_program_type" AS ENUM('events', 'campaigns', 'announcements', 'courses');
  CREATE TYPE "public"."enum__pages_v_blocks_programs_selection" AS ENUM('upcoming', 'selected');
  CREATE TYPE "public"."enum__pages_v_blocks_faq_placement" AS ENUM('general', 'courses', 'schools-partners', 'get-involved');
  CREATE TYPE "public"."enum__pages_v_blocks_faq_selection" AS ENUM('placement', 'selected');
  CREATE TYPE "public"."enum__pages_v_blocks_testimonials_selection" AS ENUM('all', 'selected');
  CREATE TYPE "public"."enum__pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_faq_placement" AS ENUM('general', 'courses', 'schools-partners', 'get-involved');
  CREATE TYPE "public"."enum_faq_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__faq_v_version_placement" AS ENUM('general', 'courses', 'schools-partners', 'get-involved');
  CREATE TYPE "public"."enum__faq_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_testimonials_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__testimonials_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_logos_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__logos_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_home_blocks_text_media_image_side" AS ENUM('left', 'right');
  CREATE TYPE "public"."enum_home_blocks_video_row_source" AS ENUM('category', 'selected');
  CREATE TYPE "public"."enum_home_blocks_programs_program_type" AS ENUM('events', 'campaigns', 'announcements', 'courses');
  CREATE TYPE "public"."enum_home_blocks_programs_selection" AS ENUM('upcoming', 'selected');
  CREATE TYPE "public"."enum_home_blocks_faq_placement" AS ENUM('general', 'courses', 'schools-partners', 'get-involved');
  CREATE TYPE "public"."enum_home_blocks_faq_selection" AS ENUM('placement', 'selected');
  CREATE TYPE "public"."enum_home_blocks_testimonials_selection" AS ENUM('all', 'selected');
  CREATE TABLE "pages_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"subheading" varchar,
  	"primary_link_label" varchar,
  	"primary_link_url" varchar,
  	"secondary_link_label" varchar,
  	"secondary_link_url" varchar,
  	"image_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_text_media" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"content" jsonb,
  	"image_id" integer,
  	"image_side" "enum_pages_blocks_text_media_image_side" DEFAULT 'right',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_featured_video" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"video_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_video_row" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"source" "enum_pages_blocks_video_row_source" DEFAULT 'category',
  	"category_id" integer,
  	"max_items" numeric DEFAULT 4,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_announcements" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"max_items" numeric DEFAULT 3,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_programs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"program_type" "enum_pages_blocks_programs_program_type",
  	"selection" "enum_pages_blocks_programs_selection" DEFAULT 'upcoming',
  	"max_items" numeric DEFAULT 3,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_faq_placement" (
  	"order" integer NOT NULL,
  	"parent_id" varchar NOT NULL,
  	"value" "enum_pages_blocks_faq_placement",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"selection" "enum_pages_blocks_faq_selection" DEFAULT 'placement',
  	"max_items" numeric DEFAULT 8,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_testimonials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"selection" "enum_pages_blocks_testimonials_selection" DEFAULT 'all',
  	"max_items" numeric DEFAULT 3,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_logo_strip" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"show_all" boolean DEFAULT true,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_schools_partners_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_schools_partners" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"description" varchar,
  	"link_label" varchar,
  	"link_url" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_newsletter_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"description" varchar,
  	"button_label" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_contact_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"description" varchar,
  	"button_label" varchar,
  	"success_message" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_coming_soon" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"description" varchar,
  	"show_waitlist" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_cta_banner" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"link_url" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar,
  	"seo_meta_title" varchar,
  	"seo_meta_description" varchar,
  	"seo_share_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "pages_rels" (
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
  
  CREATE TABLE "_pages_v_blocks_hero" (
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
  
  CREATE TABLE "_pages_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"content" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_text_media" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"content" jsonb,
  	"image_id" integer,
  	"image_side" "enum__pages_v_blocks_text_media_image_side" DEFAULT 'right',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_featured_video" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"video_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_video_row" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"source" "enum__pages_v_blocks_video_row_source" DEFAULT 'category',
  	"category_id" integer,
  	"max_items" numeric DEFAULT 4,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_announcements" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"max_items" numeric DEFAULT 3,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_programs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"program_type" "enum__pages_v_blocks_programs_program_type",
  	"selection" "enum__pages_v_blocks_programs_selection" DEFAULT 'upcoming',
  	"max_items" numeric DEFAULT 3,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_faq_placement" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__pages_v_blocks_faq_placement",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"selection" "enum__pages_v_blocks_faq_selection" DEFAULT 'placement',
  	"max_items" numeric DEFAULT 8,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_testimonials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"selection" "enum__pages_v_blocks_testimonials_selection" DEFAULT 'all',
  	"max_items" numeric DEFAULT 3,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_logo_strip" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"show_all" boolean DEFAULT true,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_schools_partners_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_schools_partners" (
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
  
  CREATE TABLE "_pages_v_blocks_newsletter_cta" (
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
  
  CREATE TABLE "_pages_v_blocks_contact_form" (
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
  
  CREATE TABLE "_pages_v_blocks_coming_soon" (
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
  
  CREATE TABLE "_pages_v_blocks_cta_banner" (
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
  
  CREATE TABLE "_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_seo_meta_title" varchar,
  	"version_seo_meta_description" varchar,
  	"version_seo_share_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_pages_v_rels" (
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
  
  CREATE TABLE "faq_placement" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_faq_placement",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "faq" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" jsonb,
  	"sort_order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_faq_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_faq_v_version_placement" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__faq_v_version_placement",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_faq_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_question" varchar,
  	"version_answer" jsonb,
  	"version_sort_order" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__faq_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "testimonials" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"quote" varchar,
  	"name" varchar,
  	"role_organization" varchar,
  	"photo_id" integer,
  	"consent_confirmed" boolean DEFAULT false,
  	"sort_order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_testimonials_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_testimonials_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_quote" varchar,
  	"version_name" varchar,
  	"version_role_organization" varchar,
  	"version_photo_id" integer,
  	"version_consent_confirmed" boolean DEFAULT false,
  	"version_sort_order" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__testimonials_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "logos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"logo_id" integer,
  	"link" varchar,
  	"sort_order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_logos_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_logos_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar,
  	"version_logo_id" integer,
  	"version_link" varchar,
  	"version_sort_order" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__logos_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "home_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar NOT NULL,
  	"subheading" varchar NOT NULL,
  	"primary_link_label" varchar NOT NULL,
  	"primary_link_url" varchar NOT NULL,
  	"secondary_link_label" varchar NOT NULL,
  	"secondary_link_url" varchar NOT NULL,
  	"image_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"content" jsonb NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_text_media" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"content" jsonb NOT NULL,
  	"image_id" integer,
  	"image_side" "enum_home_blocks_text_media_image_side" DEFAULT 'right' NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_featured_video" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"video_id" integer NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_video_row" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"source" "enum_home_blocks_video_row_source" DEFAULT 'category' NOT NULL,
  	"category_id" integer,
  	"max_items" numeric DEFAULT 4 NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_announcements" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"max_items" numeric DEFAULT 3 NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_programs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"program_type" "enum_home_blocks_programs_program_type" NOT NULL,
  	"selection" "enum_home_blocks_programs_selection" DEFAULT 'upcoming' NOT NULL,
  	"max_items" numeric DEFAULT 3 NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_faq_placement" (
  	"order" integer NOT NULL,
  	"parent_id" varchar NOT NULL,
  	"value" "enum_home_blocks_faq_placement",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "home_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"selection" "enum_home_blocks_faq_selection" DEFAULT 'placement' NOT NULL,
  	"max_items" numeric DEFAULT 8 NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_testimonials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"selection" "enum_home_blocks_testimonials_selection" DEFAULT 'all' NOT NULL,
  	"max_items" numeric DEFAULT 3 NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_logo_strip" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"show_all" boolean DEFAULT true,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_schools_partners_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "home_blocks_schools_partners" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"link_label" varchar NOT NULL,
  	"link_url" varchar NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_newsletter_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"button_label" varchar NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_contact_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"button_label" varchar NOT NULL,
  	"success_message" varchar NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_coming_soon" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"show_waitlist" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_cta_banner" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"text" varchar NOT NULL,
  	"link_label" varchar NOT NULL,
  	"link_url" varchar NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "home" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"seo_meta_title" varchar,
  	"seo_meta_description" varchar,
  	"seo_share_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "home_rels" (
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
  
  CREATE TABLE "site_settings_social_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"site_name" varchar DEFAULT 'TerraLearn' NOT NULL,
  	"tagline" varchar,
  	"contact_email" varchar,
  	"footer_text" varchar,
  	"logo_id" integer,
  	"default_share_image_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "pages_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "faq_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "testimonials_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "logos_id" integer;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_rich_text" ADD CONSTRAINT "pages_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_text_media" ADD CONSTRAINT "pages_blocks_text_media_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_text_media" ADD CONSTRAINT "pages_blocks_text_media_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_featured_video" ADD CONSTRAINT "pages_blocks_featured_video_video_id_videos_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_featured_video" ADD CONSTRAINT "pages_blocks_featured_video_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_video_row" ADD CONSTRAINT "pages_blocks_video_row_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_video_row" ADD CONSTRAINT "pages_blocks_video_row_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_announcements" ADD CONSTRAINT "pages_blocks_announcements_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_programs" ADD CONSTRAINT "pages_blocks_programs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_faq_placement" ADD CONSTRAINT "pages_blocks_faq_placement_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_faq" ADD CONSTRAINT "pages_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_testimonials" ADD CONSTRAINT "pages_blocks_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_logo_strip" ADD CONSTRAINT "pages_blocks_logo_strip_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_schools_partners_benefits" ADD CONSTRAINT "pages_blocks_schools_partners_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_schools_partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_schools_partners" ADD CONSTRAINT "pages_blocks_schools_partners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_newsletter_cta" ADD CONSTRAINT "pages_blocks_newsletter_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_contact_form" ADD CONSTRAINT "pages_blocks_contact_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_coming_soon" ADD CONSTRAINT "pages_blocks_coming_soon_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_cta_banner" ADD CONSTRAINT "pages_blocks_cta_banner_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_seo_share_image_id_media_id_fk" FOREIGN KEY ("seo_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_videos_fk" FOREIGN KEY ("videos_id") REFERENCES "public"."videos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_campaigns_fk" FOREIGN KEY ("campaigns_id") REFERENCES "public"."campaigns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_announcements_fk" FOREIGN KEY ("announcements_id") REFERENCES "public"."announcements"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_faq_fk" FOREIGN KEY ("faq_id") REFERENCES "public"."faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_logos_fk" FOREIGN KEY ("logos_id") REFERENCES "public"."logos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero" ADD CONSTRAINT "_pages_v_blocks_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero" ADD CONSTRAINT "_pages_v_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_rich_text" ADD CONSTRAINT "_pages_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_text_media" ADD CONSTRAINT "_pages_v_blocks_text_media_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_text_media" ADD CONSTRAINT "_pages_v_blocks_text_media_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_featured_video" ADD CONSTRAINT "_pages_v_blocks_featured_video_video_id_videos_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_featured_video" ADD CONSTRAINT "_pages_v_blocks_featured_video_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_video_row" ADD CONSTRAINT "_pages_v_blocks_video_row_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_video_row" ADD CONSTRAINT "_pages_v_blocks_video_row_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_announcements" ADD CONSTRAINT "_pages_v_blocks_announcements_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_programs" ADD CONSTRAINT "_pages_v_blocks_programs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_faq_placement" ADD CONSTRAINT "_pages_v_blocks_faq_placement_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_faq" ADD CONSTRAINT "_pages_v_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_testimonials" ADD CONSTRAINT "_pages_v_blocks_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_logo_strip" ADD CONSTRAINT "_pages_v_blocks_logo_strip_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_schools_partners_benefits" ADD CONSTRAINT "_pages_v_blocks_schools_partners_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_schools_partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_schools_partners" ADD CONSTRAINT "_pages_v_blocks_schools_partners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_newsletter_cta" ADD CONSTRAINT "_pages_v_blocks_newsletter_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_contact_form" ADD CONSTRAINT "_pages_v_blocks_contact_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_coming_soon" ADD CONSTRAINT "_pages_v_blocks_coming_soon_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_cta_banner" ADD CONSTRAINT "_pages_v_blocks_cta_banner_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_seo_share_image_id_media_id_fk" FOREIGN KEY ("version_seo_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_videos_fk" FOREIGN KEY ("videos_id") REFERENCES "public"."videos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_campaigns_fk" FOREIGN KEY ("campaigns_id") REFERENCES "public"."campaigns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_announcements_fk" FOREIGN KEY ("announcements_id") REFERENCES "public"."announcements"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_faq_fk" FOREIGN KEY ("faq_id") REFERENCES "public"."faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_logos_fk" FOREIGN KEY ("logos_id") REFERENCES "public"."logos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "faq_placement" ADD CONSTRAINT "faq_placement_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_faq_v_version_placement" ADD CONSTRAINT "_faq_v_version_placement_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_faq_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_faq_v" ADD CONSTRAINT "_faq_v_parent_id_faq_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."faq"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_testimonials_v" ADD CONSTRAINT "_testimonials_v_parent_id_testimonials_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."testimonials"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_testimonials_v" ADD CONSTRAINT "_testimonials_v_version_photo_id_media_id_fk" FOREIGN KEY ("version_photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "logos" ADD CONSTRAINT "logos_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_logos_v" ADD CONSTRAINT "_logos_v_parent_id_logos_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."logos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_logos_v" ADD CONSTRAINT "_logos_v_version_logo_id_media_id_fk" FOREIGN KEY ("version_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_hero" ADD CONSTRAINT "home_blocks_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_hero" ADD CONSTRAINT "home_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_rich_text" ADD CONSTRAINT "home_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_text_media" ADD CONSTRAINT "home_blocks_text_media_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_text_media" ADD CONSTRAINT "home_blocks_text_media_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_featured_video" ADD CONSTRAINT "home_blocks_featured_video_video_id_videos_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_featured_video" ADD CONSTRAINT "home_blocks_featured_video_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_video_row" ADD CONSTRAINT "home_blocks_video_row_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_video_row" ADD CONSTRAINT "home_blocks_video_row_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_announcements" ADD CONSTRAINT "home_blocks_announcements_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_programs" ADD CONSTRAINT "home_blocks_programs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_faq_placement" ADD CONSTRAINT "home_blocks_faq_placement_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."home_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_faq" ADD CONSTRAINT "home_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_testimonials" ADD CONSTRAINT "home_blocks_testimonials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_logo_strip" ADD CONSTRAINT "home_blocks_logo_strip_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_schools_partners_benefits" ADD CONSTRAINT "home_blocks_schools_partners_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_schools_partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_schools_partners" ADD CONSTRAINT "home_blocks_schools_partners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_newsletter_cta" ADD CONSTRAINT "home_blocks_newsletter_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_contact_form" ADD CONSTRAINT "home_blocks_contact_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_coming_soon" ADD CONSTRAINT "home_blocks_coming_soon_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_cta_banner" ADD CONSTRAINT "home_blocks_cta_banner_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_seo_share_image_id_media_id_fk" FOREIGN KEY ("seo_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_videos_fk" FOREIGN KEY ("videos_id") REFERENCES "public"."videos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_campaigns_fk" FOREIGN KEY ("campaigns_id") REFERENCES "public"."campaigns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_announcements_fk" FOREIGN KEY ("announcements_id") REFERENCES "public"."announcements"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_courses_fk" FOREIGN KEY ("courses_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_faq_fk" FOREIGN KEY ("faq_id") REFERENCES "public"."faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_logos_fk" FOREIGN KEY ("logos_id") REFERENCES "public"."logos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_social_links" ADD CONSTRAINT "site_settings_social_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_default_share_image_id_media_id_fk" FOREIGN KEY ("default_share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_order_idx" ON "pages_blocks_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_parent_id_idx" ON "pages_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_path_idx" ON "pages_blocks_hero" USING btree ("_path");
  CREATE INDEX "pages_blocks_hero_image_idx" ON "pages_blocks_hero" USING btree ("image_id");
  CREATE INDEX "pages_blocks_rich_text_order_idx" ON "pages_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "pages_blocks_rich_text_parent_id_idx" ON "pages_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_rich_text_path_idx" ON "pages_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "pages_blocks_text_media_order_idx" ON "pages_blocks_text_media" USING btree ("_order");
  CREATE INDEX "pages_blocks_text_media_parent_id_idx" ON "pages_blocks_text_media" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_text_media_path_idx" ON "pages_blocks_text_media" USING btree ("_path");
  CREATE INDEX "pages_blocks_text_media_image_idx" ON "pages_blocks_text_media" USING btree ("image_id");
  CREATE INDEX "pages_blocks_featured_video_order_idx" ON "pages_blocks_featured_video" USING btree ("_order");
  CREATE INDEX "pages_blocks_featured_video_parent_id_idx" ON "pages_blocks_featured_video" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_featured_video_path_idx" ON "pages_blocks_featured_video" USING btree ("_path");
  CREATE INDEX "pages_blocks_featured_video_video_idx" ON "pages_blocks_featured_video" USING btree ("video_id");
  CREATE INDEX "pages_blocks_video_row_order_idx" ON "pages_blocks_video_row" USING btree ("_order");
  CREATE INDEX "pages_blocks_video_row_parent_id_idx" ON "pages_blocks_video_row" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_video_row_path_idx" ON "pages_blocks_video_row" USING btree ("_path");
  CREATE INDEX "pages_blocks_video_row_category_idx" ON "pages_blocks_video_row" USING btree ("category_id");
  CREATE INDEX "pages_blocks_announcements_order_idx" ON "pages_blocks_announcements" USING btree ("_order");
  CREATE INDEX "pages_blocks_announcements_parent_id_idx" ON "pages_blocks_announcements" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_announcements_path_idx" ON "pages_blocks_announcements" USING btree ("_path");
  CREATE INDEX "pages_blocks_programs_order_idx" ON "pages_blocks_programs" USING btree ("_order");
  CREATE INDEX "pages_blocks_programs_parent_id_idx" ON "pages_blocks_programs" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_programs_path_idx" ON "pages_blocks_programs" USING btree ("_path");
  CREATE INDEX "pages_blocks_faq_placement_order_idx" ON "pages_blocks_faq_placement" USING btree ("order");
  CREATE INDEX "pages_blocks_faq_placement_parent_idx" ON "pages_blocks_faq_placement" USING btree ("parent_id");
  CREATE INDEX "pages_blocks_faq_order_idx" ON "pages_blocks_faq" USING btree ("_order");
  CREATE INDEX "pages_blocks_faq_parent_id_idx" ON "pages_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_faq_path_idx" ON "pages_blocks_faq" USING btree ("_path");
  CREATE INDEX "pages_blocks_testimonials_order_idx" ON "pages_blocks_testimonials" USING btree ("_order");
  CREATE INDEX "pages_blocks_testimonials_parent_id_idx" ON "pages_blocks_testimonials" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_testimonials_path_idx" ON "pages_blocks_testimonials" USING btree ("_path");
  CREATE INDEX "pages_blocks_logo_strip_order_idx" ON "pages_blocks_logo_strip" USING btree ("_order");
  CREATE INDEX "pages_blocks_logo_strip_parent_id_idx" ON "pages_blocks_logo_strip" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_logo_strip_path_idx" ON "pages_blocks_logo_strip" USING btree ("_path");
  CREATE INDEX "pages_blocks_schools_partners_benefits_order_idx" ON "pages_blocks_schools_partners_benefits" USING btree ("_order");
  CREATE INDEX "pages_blocks_schools_partners_benefits_parent_id_idx" ON "pages_blocks_schools_partners_benefits" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_schools_partners_order_idx" ON "pages_blocks_schools_partners" USING btree ("_order");
  CREATE INDEX "pages_blocks_schools_partners_parent_id_idx" ON "pages_blocks_schools_partners" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_schools_partners_path_idx" ON "pages_blocks_schools_partners" USING btree ("_path");
  CREATE INDEX "pages_blocks_newsletter_cta_order_idx" ON "pages_blocks_newsletter_cta" USING btree ("_order");
  CREATE INDEX "pages_blocks_newsletter_cta_parent_id_idx" ON "pages_blocks_newsletter_cta" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_newsletter_cta_path_idx" ON "pages_blocks_newsletter_cta" USING btree ("_path");
  CREATE INDEX "pages_blocks_contact_form_order_idx" ON "pages_blocks_contact_form" USING btree ("_order");
  CREATE INDEX "pages_blocks_contact_form_parent_id_idx" ON "pages_blocks_contact_form" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_contact_form_path_idx" ON "pages_blocks_contact_form" USING btree ("_path");
  CREATE INDEX "pages_blocks_coming_soon_order_idx" ON "pages_blocks_coming_soon" USING btree ("_order");
  CREATE INDEX "pages_blocks_coming_soon_parent_id_idx" ON "pages_blocks_coming_soon" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_coming_soon_path_idx" ON "pages_blocks_coming_soon" USING btree ("_path");
  CREATE INDEX "pages_blocks_cta_banner_order_idx" ON "pages_blocks_cta_banner" USING btree ("_order");
  CREATE INDEX "pages_blocks_cta_banner_parent_id_idx" ON "pages_blocks_cta_banner" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cta_banner_path_idx" ON "pages_blocks_cta_banner" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");
  CREATE INDEX "pages_seo_seo_share_image_idx" ON "pages" USING btree ("seo_share_image_id");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE INDEX "pages__status_idx" ON "pages" USING btree ("_status");
  CREATE INDEX "pages_rels_order_idx" ON "pages_rels" USING btree ("order");
  CREATE INDEX "pages_rels_parent_idx" ON "pages_rels" USING btree ("parent_id");
  CREATE INDEX "pages_rels_path_idx" ON "pages_rels" USING btree ("path");
  CREATE INDEX "pages_rels_videos_id_idx" ON "pages_rels" USING btree ("videos_id");
  CREATE INDEX "pages_rels_events_id_idx" ON "pages_rels" USING btree ("events_id");
  CREATE INDEX "pages_rels_campaigns_id_idx" ON "pages_rels" USING btree ("campaigns_id");
  CREATE INDEX "pages_rels_announcements_id_idx" ON "pages_rels" USING btree ("announcements_id");
  CREATE INDEX "pages_rels_courses_id_idx" ON "pages_rels" USING btree ("courses_id");
  CREATE INDEX "pages_rels_faq_id_idx" ON "pages_rels" USING btree ("faq_id");
  CREATE INDEX "pages_rels_testimonials_id_idx" ON "pages_rels" USING btree ("testimonials_id");
  CREATE INDEX "pages_rels_logos_id_idx" ON "pages_rels" USING btree ("logos_id");
  CREATE INDEX "_pages_v_blocks_hero_order_idx" ON "_pages_v_blocks_hero" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_parent_id_idx" ON "_pages_v_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_path_idx" ON "_pages_v_blocks_hero" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_hero_image_idx" ON "_pages_v_blocks_hero" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_rich_text_order_idx" ON "_pages_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_rich_text_parent_id_idx" ON "_pages_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_rich_text_path_idx" ON "_pages_v_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_text_media_order_idx" ON "_pages_v_blocks_text_media" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_text_media_parent_id_idx" ON "_pages_v_blocks_text_media" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_text_media_path_idx" ON "_pages_v_blocks_text_media" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_text_media_image_idx" ON "_pages_v_blocks_text_media" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_featured_video_order_idx" ON "_pages_v_blocks_featured_video" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_featured_video_parent_id_idx" ON "_pages_v_blocks_featured_video" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_featured_video_path_idx" ON "_pages_v_blocks_featured_video" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_featured_video_video_idx" ON "_pages_v_blocks_featured_video" USING btree ("video_id");
  CREATE INDEX "_pages_v_blocks_video_row_order_idx" ON "_pages_v_blocks_video_row" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_video_row_parent_id_idx" ON "_pages_v_blocks_video_row" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_video_row_path_idx" ON "_pages_v_blocks_video_row" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_video_row_category_idx" ON "_pages_v_blocks_video_row" USING btree ("category_id");
  CREATE INDEX "_pages_v_blocks_announcements_order_idx" ON "_pages_v_blocks_announcements" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_announcements_parent_id_idx" ON "_pages_v_blocks_announcements" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_announcements_path_idx" ON "_pages_v_blocks_announcements" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_programs_order_idx" ON "_pages_v_blocks_programs" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_programs_parent_id_idx" ON "_pages_v_blocks_programs" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_programs_path_idx" ON "_pages_v_blocks_programs" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_faq_placement_order_idx" ON "_pages_v_blocks_faq_placement" USING btree ("order");
  CREATE INDEX "_pages_v_blocks_faq_placement_parent_idx" ON "_pages_v_blocks_faq_placement" USING btree ("parent_id");
  CREATE INDEX "_pages_v_blocks_faq_order_idx" ON "_pages_v_blocks_faq" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_faq_parent_id_idx" ON "_pages_v_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_faq_path_idx" ON "_pages_v_blocks_faq" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_testimonials_order_idx" ON "_pages_v_blocks_testimonials" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_testimonials_parent_id_idx" ON "_pages_v_blocks_testimonials" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_testimonials_path_idx" ON "_pages_v_blocks_testimonials" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_logo_strip_order_idx" ON "_pages_v_blocks_logo_strip" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_logo_strip_parent_id_idx" ON "_pages_v_blocks_logo_strip" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_logo_strip_path_idx" ON "_pages_v_blocks_logo_strip" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_schools_partners_benefits_order_idx" ON "_pages_v_blocks_schools_partners_benefits" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_schools_partners_benefits_parent_id_idx" ON "_pages_v_blocks_schools_partners_benefits" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_schools_partners_order_idx" ON "_pages_v_blocks_schools_partners" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_schools_partners_parent_id_idx" ON "_pages_v_blocks_schools_partners" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_schools_partners_path_idx" ON "_pages_v_blocks_schools_partners" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_newsletter_cta_order_idx" ON "_pages_v_blocks_newsletter_cta" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_newsletter_cta_parent_id_idx" ON "_pages_v_blocks_newsletter_cta" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_newsletter_cta_path_idx" ON "_pages_v_blocks_newsletter_cta" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_contact_form_order_idx" ON "_pages_v_blocks_contact_form" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_contact_form_parent_id_idx" ON "_pages_v_blocks_contact_form" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_form_path_idx" ON "_pages_v_blocks_contact_form" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_coming_soon_order_idx" ON "_pages_v_blocks_coming_soon" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_coming_soon_parent_id_idx" ON "_pages_v_blocks_coming_soon" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_coming_soon_path_idx" ON "_pages_v_blocks_coming_soon" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_cta_banner_order_idx" ON "_pages_v_blocks_cta_banner" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_cta_banner_parent_id_idx" ON "_pages_v_blocks_cta_banner" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_banner_path_idx" ON "_pages_v_blocks_cta_banner" USING btree ("_path");
  CREATE INDEX "_pages_v_parent_idx" ON "_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_slug_idx" ON "_pages_v" USING btree ("version_slug");
  CREATE INDEX "_pages_v_version_seo_version_seo_share_image_idx" ON "_pages_v" USING btree ("version_seo_share_image_id");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_version_version__status_idx" ON "_pages_v" USING btree ("version__status");
  CREATE INDEX "_pages_v_created_at_idx" ON "_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "_pages_v" USING btree ("updated_at");
  CREATE INDEX "_pages_v_latest_idx" ON "_pages_v" USING btree ("latest");
  CREATE INDEX "_pages_v_rels_order_idx" ON "_pages_v_rels" USING btree ("order");
  CREATE INDEX "_pages_v_rels_parent_idx" ON "_pages_v_rels" USING btree ("parent_id");
  CREATE INDEX "_pages_v_rels_path_idx" ON "_pages_v_rels" USING btree ("path");
  CREATE INDEX "_pages_v_rels_videos_id_idx" ON "_pages_v_rels" USING btree ("videos_id");
  CREATE INDEX "_pages_v_rels_events_id_idx" ON "_pages_v_rels" USING btree ("events_id");
  CREATE INDEX "_pages_v_rels_campaigns_id_idx" ON "_pages_v_rels" USING btree ("campaigns_id");
  CREATE INDEX "_pages_v_rels_announcements_id_idx" ON "_pages_v_rels" USING btree ("announcements_id");
  CREATE INDEX "_pages_v_rels_courses_id_idx" ON "_pages_v_rels" USING btree ("courses_id");
  CREATE INDEX "_pages_v_rels_faq_id_idx" ON "_pages_v_rels" USING btree ("faq_id");
  CREATE INDEX "_pages_v_rels_testimonials_id_idx" ON "_pages_v_rels" USING btree ("testimonials_id");
  CREATE INDEX "_pages_v_rels_logos_id_idx" ON "_pages_v_rels" USING btree ("logos_id");
  CREATE INDEX "faq_placement_order_idx" ON "faq_placement" USING btree ("order");
  CREATE INDEX "faq_placement_parent_idx" ON "faq_placement" USING btree ("parent_id");
  CREATE INDEX "faq_updated_at_idx" ON "faq" USING btree ("updated_at");
  CREATE INDEX "faq_created_at_idx" ON "faq" USING btree ("created_at");
  CREATE INDEX "faq__status_idx" ON "faq" USING btree ("_status");
  CREATE INDEX "_faq_v_version_placement_order_idx" ON "_faq_v_version_placement" USING btree ("order");
  CREATE INDEX "_faq_v_version_placement_parent_idx" ON "_faq_v_version_placement" USING btree ("parent_id");
  CREATE INDEX "_faq_v_parent_idx" ON "_faq_v" USING btree ("parent_id");
  CREATE INDEX "_faq_v_version_version_updated_at_idx" ON "_faq_v" USING btree ("version_updated_at");
  CREATE INDEX "_faq_v_version_version_created_at_idx" ON "_faq_v" USING btree ("version_created_at");
  CREATE INDEX "_faq_v_version_version__status_idx" ON "_faq_v" USING btree ("version__status");
  CREATE INDEX "_faq_v_created_at_idx" ON "_faq_v" USING btree ("created_at");
  CREATE INDEX "_faq_v_updated_at_idx" ON "_faq_v" USING btree ("updated_at");
  CREATE INDEX "_faq_v_latest_idx" ON "_faq_v" USING btree ("latest");
  CREATE INDEX "testimonials_photo_idx" ON "testimonials" USING btree ("photo_id");
  CREATE INDEX "testimonials_updated_at_idx" ON "testimonials" USING btree ("updated_at");
  CREATE INDEX "testimonials_created_at_idx" ON "testimonials" USING btree ("created_at");
  CREATE INDEX "testimonials__status_idx" ON "testimonials" USING btree ("_status");
  CREATE INDEX "_testimonials_v_parent_idx" ON "_testimonials_v" USING btree ("parent_id");
  CREATE INDEX "_testimonials_v_version_version_photo_idx" ON "_testimonials_v" USING btree ("version_photo_id");
  CREATE INDEX "_testimonials_v_version_version_updated_at_idx" ON "_testimonials_v" USING btree ("version_updated_at");
  CREATE INDEX "_testimonials_v_version_version_created_at_idx" ON "_testimonials_v" USING btree ("version_created_at");
  CREATE INDEX "_testimonials_v_version_version__status_idx" ON "_testimonials_v" USING btree ("version__status");
  CREATE INDEX "_testimonials_v_created_at_idx" ON "_testimonials_v" USING btree ("created_at");
  CREATE INDEX "_testimonials_v_updated_at_idx" ON "_testimonials_v" USING btree ("updated_at");
  CREATE INDEX "_testimonials_v_latest_idx" ON "_testimonials_v" USING btree ("latest");
  CREATE INDEX "logos_logo_idx" ON "logos" USING btree ("logo_id");
  CREATE INDEX "logos_updated_at_idx" ON "logos" USING btree ("updated_at");
  CREATE INDEX "logos_created_at_idx" ON "logos" USING btree ("created_at");
  CREATE INDEX "logos__status_idx" ON "logos" USING btree ("_status");
  CREATE INDEX "_logos_v_parent_idx" ON "_logos_v" USING btree ("parent_id");
  CREATE INDEX "_logos_v_version_version_logo_idx" ON "_logos_v" USING btree ("version_logo_id");
  CREATE INDEX "_logos_v_version_version_updated_at_idx" ON "_logos_v" USING btree ("version_updated_at");
  CREATE INDEX "_logos_v_version_version_created_at_idx" ON "_logos_v" USING btree ("version_created_at");
  CREATE INDEX "_logos_v_version_version__status_idx" ON "_logos_v" USING btree ("version__status");
  CREATE INDEX "_logos_v_created_at_idx" ON "_logos_v" USING btree ("created_at");
  CREATE INDEX "_logos_v_updated_at_idx" ON "_logos_v" USING btree ("updated_at");
  CREATE INDEX "_logos_v_latest_idx" ON "_logos_v" USING btree ("latest");
  CREATE INDEX "home_blocks_hero_order_idx" ON "home_blocks_hero" USING btree ("_order");
  CREATE INDEX "home_blocks_hero_parent_id_idx" ON "home_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_hero_path_idx" ON "home_blocks_hero" USING btree ("_path");
  CREATE INDEX "home_blocks_hero_image_idx" ON "home_blocks_hero" USING btree ("image_id");
  CREATE INDEX "home_blocks_rich_text_order_idx" ON "home_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "home_blocks_rich_text_parent_id_idx" ON "home_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_rich_text_path_idx" ON "home_blocks_rich_text" USING btree ("_path");
  CREATE INDEX "home_blocks_text_media_order_idx" ON "home_blocks_text_media" USING btree ("_order");
  CREATE INDEX "home_blocks_text_media_parent_id_idx" ON "home_blocks_text_media" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_text_media_path_idx" ON "home_blocks_text_media" USING btree ("_path");
  CREATE INDEX "home_blocks_text_media_image_idx" ON "home_blocks_text_media" USING btree ("image_id");
  CREATE INDEX "home_blocks_featured_video_order_idx" ON "home_blocks_featured_video" USING btree ("_order");
  CREATE INDEX "home_blocks_featured_video_parent_id_idx" ON "home_blocks_featured_video" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_featured_video_path_idx" ON "home_blocks_featured_video" USING btree ("_path");
  CREATE INDEX "home_blocks_featured_video_video_idx" ON "home_blocks_featured_video" USING btree ("video_id");
  CREATE INDEX "home_blocks_video_row_order_idx" ON "home_blocks_video_row" USING btree ("_order");
  CREATE INDEX "home_blocks_video_row_parent_id_idx" ON "home_blocks_video_row" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_video_row_path_idx" ON "home_blocks_video_row" USING btree ("_path");
  CREATE INDEX "home_blocks_video_row_category_idx" ON "home_blocks_video_row" USING btree ("category_id");
  CREATE INDEX "home_blocks_announcements_order_idx" ON "home_blocks_announcements" USING btree ("_order");
  CREATE INDEX "home_blocks_announcements_parent_id_idx" ON "home_blocks_announcements" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_announcements_path_idx" ON "home_blocks_announcements" USING btree ("_path");
  CREATE INDEX "home_blocks_programs_order_idx" ON "home_blocks_programs" USING btree ("_order");
  CREATE INDEX "home_blocks_programs_parent_id_idx" ON "home_blocks_programs" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_programs_path_idx" ON "home_blocks_programs" USING btree ("_path");
  CREATE INDEX "home_blocks_faq_placement_order_idx" ON "home_blocks_faq_placement" USING btree ("order");
  CREATE INDEX "home_blocks_faq_placement_parent_idx" ON "home_blocks_faq_placement" USING btree ("parent_id");
  CREATE INDEX "home_blocks_faq_order_idx" ON "home_blocks_faq" USING btree ("_order");
  CREATE INDEX "home_blocks_faq_parent_id_idx" ON "home_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_faq_path_idx" ON "home_blocks_faq" USING btree ("_path");
  CREATE INDEX "home_blocks_testimonials_order_idx" ON "home_blocks_testimonials" USING btree ("_order");
  CREATE INDEX "home_blocks_testimonials_parent_id_idx" ON "home_blocks_testimonials" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_testimonials_path_idx" ON "home_blocks_testimonials" USING btree ("_path");
  CREATE INDEX "home_blocks_logo_strip_order_idx" ON "home_blocks_logo_strip" USING btree ("_order");
  CREATE INDEX "home_blocks_logo_strip_parent_id_idx" ON "home_blocks_logo_strip" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_logo_strip_path_idx" ON "home_blocks_logo_strip" USING btree ("_path");
  CREATE INDEX "home_blocks_schools_partners_benefits_order_idx" ON "home_blocks_schools_partners_benefits" USING btree ("_order");
  CREATE INDEX "home_blocks_schools_partners_benefits_parent_id_idx" ON "home_blocks_schools_partners_benefits" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_schools_partners_order_idx" ON "home_blocks_schools_partners" USING btree ("_order");
  CREATE INDEX "home_blocks_schools_partners_parent_id_idx" ON "home_blocks_schools_partners" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_schools_partners_path_idx" ON "home_blocks_schools_partners" USING btree ("_path");
  CREATE INDEX "home_blocks_newsletter_cta_order_idx" ON "home_blocks_newsletter_cta" USING btree ("_order");
  CREATE INDEX "home_blocks_newsletter_cta_parent_id_idx" ON "home_blocks_newsletter_cta" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_newsletter_cta_path_idx" ON "home_blocks_newsletter_cta" USING btree ("_path");
  CREATE INDEX "home_blocks_contact_form_order_idx" ON "home_blocks_contact_form" USING btree ("_order");
  CREATE INDEX "home_blocks_contact_form_parent_id_idx" ON "home_blocks_contact_form" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_contact_form_path_idx" ON "home_blocks_contact_form" USING btree ("_path");
  CREATE INDEX "home_blocks_coming_soon_order_idx" ON "home_blocks_coming_soon" USING btree ("_order");
  CREATE INDEX "home_blocks_coming_soon_parent_id_idx" ON "home_blocks_coming_soon" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_coming_soon_path_idx" ON "home_blocks_coming_soon" USING btree ("_path");
  CREATE INDEX "home_blocks_cta_banner_order_idx" ON "home_blocks_cta_banner" USING btree ("_order");
  CREATE INDEX "home_blocks_cta_banner_parent_id_idx" ON "home_blocks_cta_banner" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_cta_banner_path_idx" ON "home_blocks_cta_banner" USING btree ("_path");
  CREATE INDEX "home_seo_seo_share_image_idx" ON "home" USING btree ("seo_share_image_id");
  CREATE INDEX "home_rels_order_idx" ON "home_rels" USING btree ("order");
  CREATE INDEX "home_rels_parent_idx" ON "home_rels" USING btree ("parent_id");
  CREATE INDEX "home_rels_path_idx" ON "home_rels" USING btree ("path");
  CREATE INDEX "home_rels_videos_id_idx" ON "home_rels" USING btree ("videos_id");
  CREATE INDEX "home_rels_events_id_idx" ON "home_rels" USING btree ("events_id");
  CREATE INDEX "home_rels_campaigns_id_idx" ON "home_rels" USING btree ("campaigns_id");
  CREATE INDEX "home_rels_announcements_id_idx" ON "home_rels" USING btree ("announcements_id");
  CREATE INDEX "home_rels_courses_id_idx" ON "home_rels" USING btree ("courses_id");
  CREATE INDEX "home_rels_faq_id_idx" ON "home_rels" USING btree ("faq_id");
  CREATE INDEX "home_rels_testimonials_id_idx" ON "home_rels" USING btree ("testimonials_id");
  CREATE INDEX "home_rels_logos_id_idx" ON "home_rels" USING btree ("logos_id");
  CREATE INDEX "site_settings_social_links_order_idx" ON "site_settings_social_links" USING btree ("_order");
  CREATE INDEX "site_settings_social_links_parent_id_idx" ON "site_settings_social_links" USING btree ("_parent_id");
  CREATE INDEX "site_settings_logo_idx" ON "site_settings" USING btree ("logo_id");
  CREATE INDEX "site_settings_default_share_image_idx" ON "site_settings" USING btree ("default_share_image_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_faq_fk" FOREIGN KEY ("faq_id") REFERENCES "public"."faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_logos_fk" FOREIGN KEY ("logos_id") REFERENCES "public"."logos"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_locked_documents_rels_faq_id_idx" ON "payload_locked_documents_rels" USING btree ("faq_id");
  CREATE INDEX "payload_locked_documents_rels_testimonials_id_idx" ON "payload_locked_documents_rels" USING btree ("testimonials_id");
  CREATE INDEX "payload_locked_documents_rels_logos_id_idx" ON "payload_locked_documents_rels" USING btree ("logos_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_hero" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_rich_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_text_media" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_featured_video" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_video_row" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_announcements" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_programs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_faq_placement" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_faq" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_testimonials" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_logo_strip" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_schools_partners_benefits" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_schools_partners" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_newsletter_cta" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_contact_form" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_coming_soon" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_cta_banner" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_hero" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_rich_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_text_media" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_featured_video" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_video_row" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_announcements" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_programs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_faq_placement" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_faq" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_testimonials" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_logo_strip" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_schools_partners_benefits" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_schools_partners" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_newsletter_cta" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_contact_form" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_coming_soon" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_cta_banner" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "faq_placement" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "faq" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_faq_v_version_placement" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_faq_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "testimonials" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_testimonials_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "logos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_logos_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_hero" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_rich_text" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_text_media" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_featured_video" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_video_row" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_announcements" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_programs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_faq_placement" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_faq" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_testimonials" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_logo_strip" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_schools_partners_benefits" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_schools_partners" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_newsletter_cta" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_contact_form" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_coming_soon" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_cta_banner" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_social_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_hero" CASCADE;
  DROP TABLE "pages_blocks_rich_text" CASCADE;
  DROP TABLE "pages_blocks_text_media" CASCADE;
  DROP TABLE "pages_blocks_featured_video" CASCADE;
  DROP TABLE "pages_blocks_video_row" CASCADE;
  DROP TABLE "pages_blocks_announcements" CASCADE;
  DROP TABLE "pages_blocks_programs" CASCADE;
  DROP TABLE "pages_blocks_faq_placement" CASCADE;
  DROP TABLE "pages_blocks_faq" CASCADE;
  DROP TABLE "pages_blocks_testimonials" CASCADE;
  DROP TABLE "pages_blocks_logo_strip" CASCADE;
  DROP TABLE "pages_blocks_schools_partners_benefits" CASCADE;
  DROP TABLE "pages_blocks_schools_partners" CASCADE;
  DROP TABLE "pages_blocks_newsletter_cta" CASCADE;
  DROP TABLE "pages_blocks_contact_form" CASCADE;
  DROP TABLE "pages_blocks_coming_soon" CASCADE;
  DROP TABLE "pages_blocks_cta_banner" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "pages_rels" CASCADE;
  DROP TABLE "_pages_v_blocks_hero" CASCADE;
  DROP TABLE "_pages_v_blocks_rich_text" CASCADE;
  DROP TABLE "_pages_v_blocks_text_media" CASCADE;
  DROP TABLE "_pages_v_blocks_featured_video" CASCADE;
  DROP TABLE "_pages_v_blocks_video_row" CASCADE;
  DROP TABLE "_pages_v_blocks_announcements" CASCADE;
  DROP TABLE "_pages_v_blocks_programs" CASCADE;
  DROP TABLE "_pages_v_blocks_faq_placement" CASCADE;
  DROP TABLE "_pages_v_blocks_faq" CASCADE;
  DROP TABLE "_pages_v_blocks_testimonials" CASCADE;
  DROP TABLE "_pages_v_blocks_logo_strip" CASCADE;
  DROP TABLE "_pages_v_blocks_schools_partners_benefits" CASCADE;
  DROP TABLE "_pages_v_blocks_schools_partners" CASCADE;
  DROP TABLE "_pages_v_blocks_newsletter_cta" CASCADE;
  DROP TABLE "_pages_v_blocks_contact_form" CASCADE;
  DROP TABLE "_pages_v_blocks_coming_soon" CASCADE;
  DROP TABLE "_pages_v_blocks_cta_banner" CASCADE;
  DROP TABLE "_pages_v" CASCADE;
  DROP TABLE "_pages_v_rels" CASCADE;
  DROP TABLE "faq_placement" CASCADE;
  DROP TABLE "faq" CASCADE;
  DROP TABLE "_faq_v_version_placement" CASCADE;
  DROP TABLE "_faq_v" CASCADE;
  DROP TABLE "testimonials" CASCADE;
  DROP TABLE "_testimonials_v" CASCADE;
  DROP TABLE "logos" CASCADE;
  DROP TABLE "_logos_v" CASCADE;
  DROP TABLE "home_blocks_hero" CASCADE;
  DROP TABLE "home_blocks_rich_text" CASCADE;
  DROP TABLE "home_blocks_text_media" CASCADE;
  DROP TABLE "home_blocks_featured_video" CASCADE;
  DROP TABLE "home_blocks_video_row" CASCADE;
  DROP TABLE "home_blocks_announcements" CASCADE;
  DROP TABLE "home_blocks_programs" CASCADE;
  DROP TABLE "home_blocks_faq_placement" CASCADE;
  DROP TABLE "home_blocks_faq" CASCADE;
  DROP TABLE "home_blocks_testimonials" CASCADE;
  DROP TABLE "home_blocks_logo_strip" CASCADE;
  DROP TABLE "home_blocks_schools_partners_benefits" CASCADE;
  DROP TABLE "home_blocks_schools_partners" CASCADE;
  DROP TABLE "home_blocks_newsletter_cta" CASCADE;
  DROP TABLE "home_blocks_contact_form" CASCADE;
  DROP TABLE "home_blocks_coming_soon" CASCADE;
  DROP TABLE "home_blocks_cta_banner" CASCADE;
  DROP TABLE "home" CASCADE;
  DROP TABLE "home_rels" CASCADE;
  DROP TABLE "site_settings_social_links" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_pages_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_faq_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_testimonials_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_logos_fk";
  
  DROP INDEX "payload_locked_documents_rels_pages_id_idx";
  DROP INDEX "payload_locked_documents_rels_faq_id_idx";
  DROP INDEX "payload_locked_documents_rels_testimonials_id_idx";
  DROP INDEX "payload_locked_documents_rels_logos_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "pages_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "faq_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "testimonials_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "logos_id";
  DROP TYPE "public"."enum_pages_blocks_text_media_image_side";
  DROP TYPE "public"."enum_pages_blocks_video_row_source";
  DROP TYPE "public"."enum_pages_blocks_programs_program_type";
  DROP TYPE "public"."enum_pages_blocks_programs_selection";
  DROP TYPE "public"."enum_pages_blocks_faq_placement";
  DROP TYPE "public"."enum_pages_blocks_faq_selection";
  DROP TYPE "public"."enum_pages_blocks_testimonials_selection";
  DROP TYPE "public"."enum_pages_status";
  DROP TYPE "public"."enum__pages_v_blocks_text_media_image_side";
  DROP TYPE "public"."enum__pages_v_blocks_video_row_source";
  DROP TYPE "public"."enum__pages_v_blocks_programs_program_type";
  DROP TYPE "public"."enum__pages_v_blocks_programs_selection";
  DROP TYPE "public"."enum__pages_v_blocks_faq_placement";
  DROP TYPE "public"."enum__pages_v_blocks_faq_selection";
  DROP TYPE "public"."enum__pages_v_blocks_testimonials_selection";
  DROP TYPE "public"."enum__pages_v_version_status";
  DROP TYPE "public"."enum_faq_placement";
  DROP TYPE "public"."enum_faq_status";
  DROP TYPE "public"."enum__faq_v_version_placement";
  DROP TYPE "public"."enum__faq_v_version_status";
  DROP TYPE "public"."enum_testimonials_status";
  DROP TYPE "public"."enum__testimonials_v_version_status";
  DROP TYPE "public"."enum_logos_status";
  DROP TYPE "public"."enum__logos_v_version_status";
  DROP TYPE "public"."enum_home_blocks_text_media_image_side";
  DROP TYPE "public"."enum_home_blocks_video_row_source";
  DROP TYPE "public"."enum_home_blocks_programs_program_type";
  DROP TYPE "public"."enum_home_blocks_programs_selection";
  DROP TYPE "public"."enum_home_blocks_faq_placement";
  DROP TYPE "public"."enum_home_blocks_faq_selection";
  DROP TYPE "public"."enum_home_blocks_testimonials_selection";`)
}
