import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_roles_permissions_resource" ADD VALUE 'learnerHome' BEFORE 'libraryPage';
  CREATE TABLE "learner_home" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"greeting_line" varchar,
  	"challenge_show" boolean DEFAULT false,
  	"challenge_label" varchar,
  	"challenge_prompt" varchar,
  	"challenge_button_label" varchar,
  	"challenge_done_message" varchar,
  	"headings_continue_label" varchar,
  	"headings_library" varchar,
  	"headings_library_intro" varchar,
  	"headings_recommended" varchar,
  	"headings_journey" varchar,
  	"headings_badges" varchar,
  	"headings_favourites" varchar,
  	"headings_favourites_empty" varchar,
  	"headings_progress_intro" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  `)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "learner_home" CASCADE;
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE text;
  DROP TYPE "public"."enum_roles_permissions_resource";
  CREATE TYPE "public"."enum_roles_permissions_resource" AS ENUM('aboutPage', 'announcements', 'broadcast-deliveries', 'broadcasts', 'campaigns', 'categories', 'courses', 'email-preferences', 'events', 'faq', 'faqsPage', 'footer', 'homePage', 'home', 'inquiries', 'libraryPage', 'logos', 'media', 'navigation', 'pages', 'pricingPage', 'schoolsPage', 'siteSettings', 'subscribers', 'testimonials', 'videos', 'waitlist');
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE "public"."enum_roles_permissions_resource" USING "resource"::"public"."enum_roles_permissions_resource";`)
}
