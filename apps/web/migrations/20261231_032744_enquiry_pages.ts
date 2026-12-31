import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Points buttons saved in /admin at the new pages. Only links still on the
 * old address are changed; "Contact Us" and "General inquiries" keep /contact.
 */
async function repointSavedLinks(db: MigrateUpArgs['db']): Promise<void> {
  await db.execute(sql`
  UPDATE "home_page" SET "hero_secondary_url" = '/book-a-demo' WHERE "hero_secondary_url" = '/contact' AND "hero_secondary_label" ILIKE '%demo%';
  UPDATE "home_page" SET "closer_secondary_url" = '/book-a-demo' WHERE "closer_secondary_url" = '/contact' AND "closer_secondary_label" ILIKE '%demo%';
  UPDATE "about_page" SET "closer_primary_url" = '/book-a-demo' WHERE "closer_primary_url" = '/contact' AND "closer_primary_label" ILIKE '%demo%';
  UPDATE "schools_page" SET "hero_primary_url" = '/book-a-demo' WHERE "hero_primary_url" = '/contact';
  UPDATE "schools_page" SET "hero_secondary_url" = '/partner-with-us' WHERE "hero_secondary_url" IN ('/contact', '/partners#for-organisations') AND "hero_secondary_label" ILIKE '%partner%';
  UPDATE "schools_page" SET "schools_button_url" = '/book-a-demo' WHERE "schools_button_url" = '/contact';
  UPDATE "schools_page" SET "organisations_button_url" = '/partner-with-us' WHERE "organisations_button_url" = '/contact';
  UPDATE "schools_page" SET "closer_button_url" = '/book-a-demo' WHERE "closer_button_url" = '/contact';
  UPDATE "footer_columns_links" SET "url" = '/book-a-demo' WHERE "url" = '/contact' AND "label" ILIKE '%demo%';
  UPDATE "footer_columns_links" SET "url" = '/partner-with-us' WHERE "url" IN ('/contact', '/partners#for-organisations') AND "label" ILIKE 'partner with%';
  UPDATE "navigation_header_items" SET "url" = '/book-a-demo' WHERE "url" = '/contact' AND "label" ILIKE '%demo%';
  UPDATE "navigation_header_items" SET "url" = '/partner-with-us' WHERE "url" IN ('/contact', '/partners#for-organisations') AND "label" ILIKE 'partner with%';`)

  for (const name of FAQ_TABLES) {
    const table = sql.identifier(name)
    const answers = await db.execute(sql`SELECT "id", "answer" FROM ${table} WHERE "answer"::text LIKE '%/contact%'`)
    for (const row of answers.rows) {
      const answer = structuredClone(row.answer)
      if (repointDemoLinks(answer)) {
        await db.execute(sql`UPDATE ${table} SET "answer" = ${JSON.stringify(answer)}::jsonb WHERE "id" = ${row.id}`)
      }
    }
  }
}

const FAQ_TABLES = ['faqs_page_general_questions', 'faqs_page_parents_questions', 'faqs_page_schools_questions', 'faqs_page_getting_started_questions']

type LinkNode = { type?: unknown; fields?: { url?: unknown }; children?: unknown }

/** In a saved FAQ answer, "book a demo" links to /contact become /book-a-demo. True when something changed. */
function repointDemoLinks(node: unknown): boolean {
  if (typeof node !== 'object' || node === null) return false
  const link: LinkNode = node
  if (link.type === 'link' && link.fields?.url === '/contact' && /demo/i.test(JSON.stringify(link.children ?? ''))) {
    link.fields.url = '/book-a-demo'
    return true
  }
  return Object.values(node).map(repointDemoLinks).includes(true)
}

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_demo_page_form_who_name_box" AS ENUM('required', 'optional', 'hidden');
  CREATE TYPE "public"."enum_demo_page_title_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito', 'bricolage', 'fredoka', 'baloo', 'quicksand', 'poppins', 'montserrat', 'inter', 'spaceGrotesk', 'geist', 'gelasio', 'playfair', 'lora', 'dmSerif', 'caveat', 'patrickHand');
  CREATE TYPE "public"."enum_demo_page_title_style_size" AS ENUM('design', 'xs', 's', 'm', 'l', 'xl', 'xxl');
  CREATE TYPE "public"."enum_demo_page_title_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_demo_page_title_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  CREATE TYPE "public"."enum_demo_page_title_style_align" AS ENUM('design', 'left', 'center', 'right');
  CREATE TYPE "public"."enum_partner_page_title_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito', 'bricolage', 'fredoka', 'baloo', 'quicksand', 'poppins', 'montserrat', 'inter', 'spaceGrotesk', 'geist', 'gelasio', 'playfair', 'lora', 'dmSerif', 'caveat', 'patrickHand');
  CREATE TYPE "public"."enum_partner_page_title_style_size" AS ENUM('design', 'xs', 's', 'm', 'l', 'xl', 'xxl');
  CREATE TYPE "public"."enum_partner_page_title_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_partner_page_title_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  CREATE TYPE "public"."enum_partner_page_title_style_align" AS ENUM('design', 'left', 'center', 'right');
  ALTER TYPE "public"."enum_roles_permissions_resource" ADD VALUE 'demoPage' BEFORE 'broadcast-deliveries';
  ALTER TYPE "public"."enum_roles_permissions_resource" ADD VALUE 'partnerPage' BEFORE 'pricingPage';
  CREATE TABLE "demo_page_form_who" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"name_box" "enum_demo_page_form_who_name_box" DEFAULT 'required' NOT NULL
  );
  
  CREATE TABLE "demo_page_form_learners" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "demo_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" jsonb NOT NULL,
  	"title_style_font" "enum_demo_page_title_style_font" DEFAULT 'design',
  	"title_style_size" "enum_demo_page_title_style_size" DEFAULT 'design',
  	"title_style_weight" "enum_demo_page_title_style_weight" DEFAULT 'design',
  	"title_style_colour" "enum_demo_page_title_style_colour" DEFAULT 'design',
  	"title_style_align" "enum_demo_page_title_style_align" DEFAULT 'design',
  	"title_style_italic" boolean DEFAULT false,
  	"title_style_underline" boolean DEFAULT false,
  	"intro" jsonb NOT NULL,
  	"form_who_label" varchar,
  	"form_learners_label" varchar,
  	"form_name_label" varchar,
  	"form_email_label" varchar,
  	"form_organisation_label" varchar,
  	"form_message_label" varchar,
  	"form_message_placeholder" varchar,
  	"button_label" varchar,
  	"whats_app_number" varchar,
  	"whats_app_label" varchar,
  	"whats_app_message" varchar,
  	"success_heading" varchar,
  	"success_message" varchar,
  	"seo_meta_title" varchar,
  	"seo_meta_description" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "partner_page_form_interests" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "partner_page_form_who" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "partner_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" jsonb NOT NULL,
  	"title_style_font" "enum_partner_page_title_style_font" DEFAULT 'design',
  	"title_style_size" "enum_partner_page_title_style_size" DEFAULT 'design',
  	"title_style_weight" "enum_partner_page_title_style_weight" DEFAULT 'design',
  	"title_style_colour" "enum_partner_page_title_style_colour" DEFAULT 'design',
  	"title_style_align" "enum_partner_page_title_style_align" DEFAULT 'design',
  	"title_style_italic" boolean DEFAULT false,
  	"title_style_underline" boolean DEFAULT false,
  	"intro" jsonb NOT NULL,
  	"form_interests_label" varchar,
  	"form_who_label" varchar,
  	"form_name_label" varchar,
  	"form_email_label" varchar,
  	"form_organisation_label" varchar,
  	"form_message_label" varchar,
  	"form_message_placeholder" varchar,
  	"button_label" varchar,
  	"success_heading" varchar,
  	"success_message" varchar,
  	"seo_meta_title" varchar,
  	"seo_meta_description" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  -- allow-destructive: only changes the default links of eight buttons; no data is touched
  ALTER TABLE "home_page" ALTER COLUMN "hero_secondary_url" SET DEFAULT '/book-a-demo';
  ALTER TABLE "home_page" ALTER COLUMN "closer_secondary_url" SET DEFAULT '/book-a-demo';
  ALTER TABLE "about_page" ALTER COLUMN "closer_primary_url" SET DEFAULT '/book-a-demo';
  ALTER TABLE "schools_page" ALTER COLUMN "hero_primary_url" SET DEFAULT '/book-a-demo';
  ALTER TABLE "schools_page" ALTER COLUMN "hero_secondary_url" SET DEFAULT '/partner-with-us';
  ALTER TABLE "schools_page" ALTER COLUMN "schools_button_url" SET DEFAULT '/book-a-demo';
  ALTER TABLE "schools_page" ALTER COLUMN "organisations_button_url" SET DEFAULT '/partner-with-us';
  ALTER TABLE "schools_page" ALTER COLUMN "closer_button_url" SET DEFAULT '/book-a-demo';
  ALTER TABLE "demo_page_form_who" ADD CONSTRAINT "demo_page_form_who_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."demo_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "demo_page_form_learners" ADD CONSTRAINT "demo_page_form_learners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."demo_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "partner_page_form_interests" ADD CONSTRAINT "partner_page_form_interests_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."partner_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "partner_page_form_who" ADD CONSTRAINT "partner_page_form_who_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."partner_page"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "demo_page_form_who_order_idx" ON "demo_page_form_who" USING btree ("_order");
  CREATE INDEX "demo_page_form_who_parent_id_idx" ON "demo_page_form_who" USING btree ("_parent_id");
  CREATE INDEX "demo_page_form_learners_order_idx" ON "demo_page_form_learners" USING btree ("_order");
  CREATE INDEX "demo_page_form_learners_parent_id_idx" ON "demo_page_form_learners" USING btree ("_parent_id");
  CREATE INDEX "partner_page_form_interests_order_idx" ON "partner_page_form_interests" USING btree ("_order");
  CREATE INDEX "partner_page_form_interests_parent_id_idx" ON "partner_page_form_interests" USING btree ("_parent_id");
  CREATE INDEX "partner_page_form_who_order_idx" ON "partner_page_form_who" USING btree ("_order");
  CREATE INDEX "partner_page_form_who_parent_id_idx" ON "partner_page_form_who" USING btree ("_parent_id");`)
  await repointSavedLinks(db)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "demo_page_form_who" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "demo_page_form_learners" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "demo_page" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "partner_page_form_interests" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "partner_page_form_who" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "partner_page" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "demo_page_form_who" CASCADE;
  DROP TABLE "demo_page_form_learners" CASCADE;
  DROP TABLE "demo_page" CASCADE;
  DROP TABLE "partner_page_form_interests" CASCADE;
  DROP TABLE "partner_page_form_who" CASCADE;
  DROP TABLE "partner_page" CASCADE;
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE text;
  DELETE FROM "roles_permissions" WHERE "resource" IN ('demoPage', 'partnerPage');
  DROP TYPE "public"."enum_roles_permissions_resource";
  CREATE TYPE "public"."enum_roles_permissions_resource" AS ENUM('aboutPage', 'announcements', 'broadcast-deliveries', 'broadcasts', 'campaigns', 'categories', 'courses', 'email-preferences', 'events', 'faq', 'faqsPage', 'footer', 'homePage', 'home', 'inquiries', 'learnerHome', 'libraryPage', 'logos', 'media', 'navigation', 'pages', 'pricingPage', 'schoolsPage', 'siteSettings', 'subscribers', 'testimonials', 'videos', 'waitlist');
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE "public"."enum_roles_permissions_resource" USING "resource"::"public"."enum_roles_permissions_resource";
  ALTER TABLE "home_page" ALTER COLUMN "hero_secondary_url" SET DEFAULT '/contact';
  ALTER TABLE "home_page" ALTER COLUMN "closer_secondary_url" SET DEFAULT '/contact';
  ALTER TABLE "about_page" ALTER COLUMN "closer_primary_url" SET DEFAULT '/contact';
  ALTER TABLE "schools_page" ALTER COLUMN "hero_primary_url" SET DEFAULT '/contact';
  ALTER TABLE "schools_page" ALTER COLUMN "hero_secondary_url" SET DEFAULT '/partners#for-organisations';
  ALTER TABLE "schools_page" ALTER COLUMN "schools_button_url" SET DEFAULT '/contact';
  ALTER TABLE "schools_page" ALTER COLUMN "organisations_button_url" SET DEFAULT '/contact';
  ALTER TABLE "schools_page" ALTER COLUMN "closer_button_url" SET DEFAULT '/contact';
  DROP TYPE "public"."enum_demo_page_form_who_name_box";
  DROP TYPE "public"."enum_demo_page_title_style_font";
  DROP TYPE "public"."enum_demo_page_title_style_size";
  DROP TYPE "public"."enum_demo_page_title_style_weight";
  DROP TYPE "public"."enum_demo_page_title_style_colour";
  DROP TYPE "public"."enum_demo_page_title_style_align";
  DROP TYPE "public"."enum_partner_page_title_style_font";
  DROP TYPE "public"."enum_partner_page_title_style_size";
  DROP TYPE "public"."enum_partner_page_title_style_weight";
  DROP TYPE "public"."enum_partner_page_title_style_colour";
  DROP TYPE "public"."enum_partner_page_title_style_align";`)
}
