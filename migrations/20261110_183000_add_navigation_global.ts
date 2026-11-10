import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres';

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TYPE "public"."enum_roles_permissions_resource" ADD VALUE IF NOT EXISTS 'navigation';

    CREATE TABLE IF NOT EXISTS "navigation" (
      "id" serial PRIMARY KEY NOT NULL,
      "cta_label" varchar DEFAULT 'Get involved' NOT NULL,
      "cta_url" varchar DEFAULT '/get-involved' NOT NULL,
      "cta_page_id" integer,
      "updated_at" timestamp(3) with time zone,
      "created_at" timestamp(3) with time zone
    );

    CREATE TABLE IF NOT EXISTS "navigation_header_items" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "label" varchar NOT NULL,
      "url" varchar NOT NULL,
      "page_id" integer
    );

    CREATE TABLE IF NOT EXISTS "navigation_footer_links" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "label" varchar NOT NULL,
      "url" varchar NOT NULL,
      "page_id" integer
    );

    DO $$ BEGIN
      ALTER TABLE "navigation" ADD CONSTRAINT "navigation_cta_page_id_pages_id_fk" FOREIGN KEY ("cta_page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      ALTER TABLE "navigation_header_items" ADD CONSTRAINT "navigation_header_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      ALTER TABLE "navigation_header_items" ADD CONSTRAINT "navigation_header_items_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      ALTER TABLE "navigation_footer_links" ADD CONSTRAINT "navigation_footer_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
      ALTER TABLE "navigation_footer_links" ADD CONSTRAINT "navigation_footer_links_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;

    CREATE INDEX IF NOT EXISTS "navigation_cta_page_idx" ON "navigation" USING btree ("cta_page_id");
    CREATE INDEX IF NOT EXISTS "navigation_header_items_order_idx" ON "navigation_header_items" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "navigation_header_items_parent_id_idx" ON "navigation_header_items" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "navigation_header_items_page_idx" ON "navigation_header_items" USING btree ("page_id");
    CREATE INDEX IF NOT EXISTS "navigation_footer_links_order_idx" ON "navigation_footer_links" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "navigation_footer_links_parent_id_idx" ON "navigation_footer_links" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "navigation_footer_links_page_idx" ON "navigation_footer_links" USING btree ("page_id");
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE IF EXISTS "navigation_footer_links" CASCADE;
    DROP TABLE IF EXISTS "navigation_header_items" CASCADE;
    DROP TABLE IF EXISTS "navigation" CASCADE;
  `);
}

