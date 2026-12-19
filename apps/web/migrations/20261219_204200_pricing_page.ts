import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pricing_page_hero_audiences_icon" AS ENUM('home', 'school', 'people', 'child', 'heart', 'globe');
  CREATE TYPE "public"."enum_pricing_page_hero_title_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito', 'bricolage', 'fredoka', 'baloo', 'quicksand', 'poppins', 'montserrat', 'inter', 'spaceGrotesk', 'geist', 'gelasio', 'playfair', 'lora', 'dmSerif', 'caveat', 'patrickHand');
  CREATE TYPE "public"."enum_pricing_page_hero_title_style_size" AS ENUM('design', 'xs', 's', 'm', 'l', 'xl', 'xxl');
  CREATE TYPE "public"."enum_pricing_page_hero_title_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_pricing_page_hero_title_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  CREATE TYPE "public"."enum_pricing_page_hero_title_style_align" AS ENUM('design', 'left', 'center', 'right');
  CREATE TYPE "public"."enum_pricing_page_notify_heading_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito', 'bricolage', 'fredoka', 'baloo', 'quicksand', 'poppins', 'montserrat', 'inter', 'spaceGrotesk', 'geist', 'gelasio', 'playfair', 'lora', 'dmSerif', 'caveat', 'patrickHand');
  CREATE TYPE "public"."enum_pricing_page_notify_heading_style_size" AS ENUM('design', 'xs', 's', 'm', 'l', 'xl', 'xxl');
  CREATE TYPE "public"."enum_pricing_page_notify_heading_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_pricing_page_notify_heading_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  CREATE TYPE "public"."enum_pricing_page_notify_heading_style_align" AS ENUM('design', 'left', 'center', 'right');
  ALTER TYPE "public"."enum_roles_permissions_resource" ADD VALUE 'pricingPage' BEFORE 'schoolsPage';
  CREATE TABLE "pricing_page_hero_audiences" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"icon" "enum_pricing_page_hero_audiences_icon" DEFAULT 'home' NOT NULL
  );
  
  CREATE TABLE "pricing_page_plan_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "pricing_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_eyebrow" varchar,
  	"hero_title" jsonb NOT NULL,
  	"hero_title_style_font" "enum_pricing_page_hero_title_style_font" DEFAULT 'design',
  	"hero_title_style_size" "enum_pricing_page_hero_title_style_size" DEFAULT 'design',
  	"hero_title_style_weight" "enum_pricing_page_hero_title_style_weight" DEFAULT 'design',
  	"hero_title_style_colour" "enum_pricing_page_hero_title_style_colour" DEFAULT 'design',
  	"hero_title_style_align" "enum_pricing_page_hero_title_style_align" DEFAULT 'design',
  	"hero_title_style_italic" boolean DEFAULT false,
  	"hero_title_style_underline" boolean DEFAULT false,
  	"hero_title_note" varchar,
  	"hero_intro" jsonb,
  	"plan_label" varchar,
  	"plan_price" varchar,
  	"plan_price_note" varchar,
  	"plan_subline" varchar,
  	"plan_button_label" varchar DEFAULT 'Start exploring',
  	"plan_button_url" varchar DEFAULT '/explore',
  	"plan_footnote" varchar,
  	"plan_left_picture_id" integer,
  	"plan_right_picture_id" integer,
  	"plan_show_left_picture" boolean DEFAULT true,
  	"plan_show_right_picture" boolean DEFAULT true,
  	"notify_show" boolean DEFAULT true,
  	"notify_sticker_big" varchar,
  	"notify_sticker_small" varchar,
  	"notify_badge" varchar,
  	"notify_heading" jsonb NOT NULL,
  	"notify_heading_style_font" "enum_pricing_page_notify_heading_style_font" DEFAULT 'design',
  	"notify_heading_style_size" "enum_pricing_page_notify_heading_style_size" DEFAULT 'design',
  	"notify_heading_style_weight" "enum_pricing_page_notify_heading_style_weight" DEFAULT 'design',
  	"notify_heading_style_colour" "enum_pricing_page_notify_heading_style_colour" DEFAULT 'design',
  	"notify_heading_style_align" "enum_pricing_page_notify_heading_style_align" DEFAULT 'design',
  	"notify_heading_style_italic" boolean DEFAULT false,
  	"notify_heading_style_underline" boolean DEFAULT false,
  	"notify_text" jsonb,
  	"notify_placeholder" varchar,
  	"notify_button_label" varchar,
  	"notify_success_message" varchar,
  	"faq_line_show" boolean DEFAULT true,
  	"faq_line_text" varchar,
  	"faq_line_link_label" varchar DEFAULT 'Read our FAQs',
  	"faq_line_link_url" varchar DEFAULT '/faqs',
  	"seo_meta_title" varchar DEFAULT 'Pricing',
  	"seo_meta_description" varchar DEFAULT 'TerraLearn is free for families, schools and organisations for now. Leave your email to hear before anything changes, and get 25% off new courses.',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "waitlist" ADD COLUMN "source" varchar;
  ALTER TABLE "pricing_page_hero_audiences" ADD CONSTRAINT "pricing_page_hero_audiences_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pricing_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pricing_page_plan_features" ADD CONSTRAINT "pricing_page_plan_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pricing_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pricing_page" ADD CONSTRAINT "pricing_page_plan_left_picture_id_media_id_fk" FOREIGN KEY ("plan_left_picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pricing_page" ADD CONSTRAINT "pricing_page_plan_right_picture_id_media_id_fk" FOREIGN KEY ("plan_right_picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pricing_page_hero_audiences_order_idx" ON "pricing_page_hero_audiences" USING btree ("_order");
  CREATE INDEX "pricing_page_hero_audiences_parent_id_idx" ON "pricing_page_hero_audiences" USING btree ("_parent_id");
  CREATE INDEX "pricing_page_plan_features_order_idx" ON "pricing_page_plan_features" USING btree ("_order");
  CREATE INDEX "pricing_page_plan_features_parent_id_idx" ON "pricing_page_plan_features" USING btree ("_parent_id");
  CREATE INDEX "pricing_page_plan_plan_left_picture_idx" ON "pricing_page" USING btree ("plan_left_picture_id");
  CREATE INDEX "pricing_page_plan_plan_right_picture_idx" ON "pricing_page" USING btree ("plan_right_picture_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pricing_page_hero_audiences" CASCADE;
  DROP TABLE "pricing_page_plan_features" CASCADE;
  DROP TABLE "pricing_page" CASCADE;
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE text;
  DROP TYPE "public"."enum_roles_permissions_resource";
  CREATE TYPE "public"."enum_roles_permissions_resource" AS ENUM('aboutPage', 'announcements', 'campaigns', 'categories', 'courses', 'events', 'faq', 'faqsPage', 'footer', 'homePage', 'home', 'inquiries', 'logos', 'media', 'navigation', 'pages', 'schoolsPage', 'siteSettings', 'subscribers', 'testimonials', 'videos', 'waitlist');
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE "public"."enum_roles_permissions_resource" USING "resource"::"public"."enum_roles_permissions_resource";
  ALTER TABLE "waitlist" DROP COLUMN "source";
  DROP TYPE "public"."enum_pricing_page_hero_audiences_icon";
  DROP TYPE "public"."enum_pricing_page_hero_title_style_font";
  DROP TYPE "public"."enum_pricing_page_hero_title_style_size";
  DROP TYPE "public"."enum_pricing_page_hero_title_style_weight";
  DROP TYPE "public"."enum_pricing_page_hero_title_style_colour";
  DROP TYPE "public"."enum_pricing_page_hero_title_style_align";
  DROP TYPE "public"."enum_pricing_page_notify_heading_style_font";
  DROP TYPE "public"."enum_pricing_page_notify_heading_style_size";
  DROP TYPE "public"."enum_pricing_page_notify_heading_style_weight";
  DROP TYPE "public"."enum_pricing_page_notify_heading_style_colour";
  DROP TYPE "public"."enum_pricing_page_notify_heading_style_align";`)
}
