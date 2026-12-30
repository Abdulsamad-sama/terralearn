import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_email_preferences_newsletter_status" AS ENUM('unset', 'opted_in', 'opted_out');
  CREATE TYPE "public"."enum_email_preferences_launch_status" AS ENUM('unset', 'opted_in', 'opted_out');
  CREATE TYPE "public"."enum_email_preferences_pricing_status" AS ENUM('unset', 'opted_in', 'opted_out');
  CREATE TYPE "public"."enum_email_preferences_announcements_status" AS ENUM('unset', 'opted_in', 'opted_out');
  CREATE TYPE "public"."enum_email_preferences_suppressed_reason" AS ENUM('bounced', 'complained');
  CREATE TYPE "public"."enum_broadcasts_email_type" AS ENUM('newsletter', 'launch', 'pricing', 'announcements');
  CREATE TYPE "public"."enum_broadcasts_status" AS ENUM('draft', 'sending', 'sent', 'partly_failed', 'cancelled');
  CREATE TYPE "public"."enum_broadcast_deliveries_status" AS ENUM('sent', 'failed', 'skipped');
  ALTER TYPE "public"."enum_roles_permissions_resource" ADD VALUE 'broadcast-deliveries' BEFORE 'campaigns';
  ALTER TYPE "public"."enum_roles_permissions_resource" ADD VALUE 'broadcasts' BEFORE 'campaigns';
  ALTER TYPE "public"."enum_roles_permissions_resource" ADD VALUE 'email-preferences' BEFORE 'events';
  CREATE TABLE "email_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"newsletter_status" "enum_email_preferences_newsletter_status" DEFAULT 'unset' NOT NULL,
  	"newsletter_updated_at" timestamp(3) with time zone,
  	"newsletter_source" varchar,
  	"launch_status" "enum_email_preferences_launch_status" DEFAULT 'unset' NOT NULL,
  	"launch_updated_at" timestamp(3) with time zone,
  	"launch_source" varchar,
  	"pricing_status" "enum_email_preferences_pricing_status" DEFAULT 'unset' NOT NULL,
  	"pricing_updated_at" timestamp(3) with time zone,
  	"pricing_source" varchar,
  	"announcements_status" "enum_email_preferences_announcements_status" DEFAULT 'unset' NOT NULL,
  	"announcements_updated_at" timestamp(3) with time zone,
  	"announcements_source" varchar,
  	"unsubscribed_all" boolean DEFAULT false,
  	"unsubscribed_all_at" timestamp(3) with time zone,
  	"unsubscribed_all_source" varchar,
  	"suppressed" boolean DEFAULT false,
  	"suppressed_reason" "enum_email_preferences_suppressed_reason",
  	"suppressed_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "broadcasts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"email_type" "enum_broadcasts_email_type" DEFAULT 'newsletter' NOT NULL,
  	"subject" varchar NOT NULL,
  	"preview_text" varchar,
  	"body" jsonb NOT NULL,
  	"status" "enum_broadcasts_status" DEFAULT 'draft' NOT NULL,
  	"recipient_count" numeric DEFAULT 0,
  	"sent_count" numeric DEFAULT 0,
  	"failed_count" numeric DEFAULT 0,
  	"skipped_count" numeric DEFAULT 0,
  	"sender_id" integer,
  	"started_at" timestamp(3) with time zone,
  	"completed_at" timestamp(3) with time zone,
  	"last_error" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "broadcast_deliveries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"broadcast_id" integer NOT NULL,
  	"email" varchar NOT NULL,
  	"status" "enum_broadcast_deliveries_status" NOT NULL,
  	"resend_id" varchar,
  	"error" varchar,
  	"sent_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "roles_permissions" ADD COLUMN "send" boolean DEFAULT false;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "email_preferences_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "broadcasts_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "broadcast_deliveries_id" integer;
  ALTER TABLE "broadcasts" ADD CONSTRAINT "broadcasts_sender_id_users_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "broadcast_deliveries" ADD CONSTRAINT "broadcast_deliveries_broadcast_id_broadcasts_id_fk" FOREIGN KEY ("broadcast_id") REFERENCES "public"."broadcasts"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "email_preferences_email_idx" ON "email_preferences" USING btree ("email");
  CREATE INDEX "email_preferences_updated_at_idx" ON "email_preferences" USING btree ("updated_at");
  CREATE INDEX "email_preferences_created_at_idx" ON "email_preferences" USING btree ("created_at");
  CREATE INDEX "broadcasts_sender_idx" ON "broadcasts" USING btree ("sender_id");
  CREATE INDEX "broadcasts_updated_at_idx" ON "broadcasts" USING btree ("updated_at");
  CREATE INDEX "broadcasts_created_at_idx" ON "broadcasts" USING btree ("created_at");
  CREATE INDEX "broadcast_deliveries_broadcast_idx" ON "broadcast_deliveries" USING btree ("broadcast_id");
  CREATE INDEX "broadcast_deliveries_email_idx" ON "broadcast_deliveries" USING btree ("email");
  CREATE INDEX "broadcast_deliveries_updated_at_idx" ON "broadcast_deliveries" USING btree ("updated_at");
  CREATE INDEX "broadcast_deliveries_created_at_idx" ON "broadcast_deliveries" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_email_preferences_fk" FOREIGN KEY ("email_preferences_id") REFERENCES "public"."email_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_broadcasts_fk" FOREIGN KEY ("broadcasts_id") REFERENCES "public"."broadcasts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_broadcast_deliveries_fk" FOREIGN KEY ("broadcast_deliveries_id") REFERENCES "public"."broadcast_deliveries"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_email_preferences_id_idx" ON "payload_locked_documents_rels" USING btree ("email_preferences_id");
  CREATE INDEX "payload_locked_documents_rels_broadcasts_id_idx" ON "payload_locked_documents_rels" USING btree ("broadcasts_id");
  CREATE INDEX "payload_locked_documents_rels_broadcast_deliveries_id_idx" ON "payload_locked_documents_rels" USING btree ("broadcast_deliveries_id");

  -- Backfill email_preferences from existing subscribers without opting anyone into new types.
  -- Existing UNSUBSCRIBED subscribers stay opted out of newsletter and announcements.
  INSERT INTO "email_preferences" (
    "email",
    "newsletter_status",
    "newsletter_updated_at",
    "newsletter_source",
    "announcements_status",
    "announcements_updated_at",
    "announcements_source"
  )
  SELECT
    LOWER(TRIM("email")),
    CASE WHEN "status" = 'UNSUBSCRIBED' THEN 'opted_out'::"enum_email_preferences_newsletter_status" ELSE 'opted_in'::"enum_email_preferences_newsletter_status" END,
    COALESCE("unsubscribed_at", "subscribed_at", "created_at"),
    COALESCE("source", 'subscribers_migration'),
    CASE WHEN "status" = 'UNSUBSCRIBED' THEN 'opted_out'::"enum_email_preferences_announcements_status" ELSE 'unset'::"enum_email_preferences_announcements_status" END,
    CASE WHEN "status" = 'UNSUBSCRIBED' THEN COALESCE("unsubscribed_at", "updated_at") ELSE NULL END,
    CASE WHEN "status" = 'UNSUBSCRIBED' THEN 'subscribers_migration' ELSE NULL END
  FROM "subscribers"
  ON CONFLICT ("email") DO NOTHING;

  -- Backfill email_preferences from existing waitlist entries without opting anyone into newsletter/announcements.
  -- Entries with source = 'pricing' get launch + pricing; other waitlist entries get launch only.
  INSERT INTO "email_preferences" (
    "email",
    "launch_status",
    "launch_updated_at",
    "launch_source",
    "pricing_status",
    "pricing_updated_at",
    "pricing_source"
  )
  SELECT
    LOWER(TRIM("email")),
    'opted_in'::"enum_email_preferences_launch_status",
    "created_at",
    COALESCE("source", 'waitlist_migration'),
    CASE WHEN "source" = 'pricing' THEN 'opted_in'::"enum_email_preferences_pricing_status" ELSE 'unset'::"enum_email_preferences_pricing_status" END,
    CASE WHEN "source" = 'pricing' THEN "created_at" ELSE NULL END,
    CASE WHEN "source" = 'pricing' THEN 'pricing' ELSE NULL END
  FROM "waitlist"
  ON CONFLICT ("email") DO UPDATE SET
    "launch_status" = CASE
      WHEN "email_preferences"."launch_status" = 'unset' THEN EXCLUDED."launch_status"
      ELSE "email_preferences"."launch_status"
    END,
    "launch_updated_at" = COALESCE("email_preferences"."launch_updated_at", EXCLUDED."launch_updated_at"),
    "launch_source" = COALESCE("email_preferences"."launch_source", EXCLUDED."launch_source"),
    "pricing_status" = CASE
      WHEN "email_preferences"."pricing_status" = 'unset' AND EXCLUDED."pricing_status" = 'opted_in' THEN EXCLUDED."pricing_status"
      ELSE "email_preferences"."pricing_status"
    END,
    "pricing_updated_at" = COALESCE("email_preferences"."pricing_updated_at", EXCLUDED."pricing_updated_at"),
    "pricing_source" = COALESCE("email_preferences"."pricing_source", EXCLUDED."pricing_source");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "email_preferences" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "broadcasts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "broadcast_deliveries" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "email_preferences" CASCADE;
  DROP TABLE "broadcasts" CASCADE;
  DROP TABLE "broadcast_deliveries" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_email_preferences_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_broadcasts_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_broadcast_deliveries_fk";
  
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE text;
  DROP TYPE "public"."enum_roles_permissions_resource";
  CREATE TYPE "public"."enum_roles_permissions_resource" AS ENUM('aboutPage', 'announcements', 'campaigns', 'categories', 'courses', 'events', 'faq', 'faqsPage', 'footer', 'homePage', 'home', 'inquiries', 'libraryPage', 'logos', 'media', 'navigation', 'pages', 'pricingPage', 'schoolsPage', 'siteSettings', 'subscribers', 'testimonials', 'videos', 'waitlist');
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE "public"."enum_roles_permissions_resource" USING "resource"::"public"."enum_roles_permissions_resource";
  DROP INDEX "payload_locked_documents_rels_email_preferences_id_idx";
  DROP INDEX "payload_locked_documents_rels_broadcasts_id_idx";
  DROP INDEX "payload_locked_documents_rels_broadcast_deliveries_id_idx";
  ALTER TABLE "roles_permissions" DROP COLUMN "send";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "email_preferences_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "broadcasts_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "broadcast_deliveries_id";
  DROP TYPE "public"."enum_email_preferences_newsletter_status";
  DROP TYPE "public"."enum_email_preferences_launch_status";
  DROP TYPE "public"."enum_email_preferences_pricing_status";
  DROP TYPE "public"."enum_email_preferences_announcements_status";
  DROP TYPE "public"."enum_email_preferences_suppressed_reason";
  DROP TYPE "public"."enum_broadcasts_email_type";
  DROP TYPE "public"."enum_broadcasts_status";
  DROP TYPE "public"."enum_broadcast_deliveries_status";`)
}
