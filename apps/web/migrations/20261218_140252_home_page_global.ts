import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_home_page_hero_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito');
  CREATE TYPE "public"."enum_home_page_hero_style_size" AS ENUM('design', 's', 'm', 'l', 'xl');
  CREATE TYPE "public"."enum_home_page_hero_style_colour" AS ENUM('design', 'ink', 'blue', 'clay', 'sea', 'rust', 'orange');
  CREATE TYPE "public"."enum_home_page_ticker_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito');
  CREATE TYPE "public"."enum_home_page_ticker_style_size" AS ENUM('design', 's', 'm', 'l', 'xl');
  CREATE TYPE "public"."enum_home_page_ticker_style_colour" AS ENUM('design', 'ink', 'blue', 'clay', 'sea', 'rust', 'orange');
  CREATE TYPE "public"."enum_home_page_offer_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito');
  CREATE TYPE "public"."enum_home_page_offer_style_size" AS ENUM('design', 's', 'm', 'l', 'xl');
  CREATE TYPE "public"."enum_home_page_offer_style_colour" AS ENUM('design', 'ink', 'blue', 'clay', 'sea', 'rust', 'orange');
  CREATE TYPE "public"."enum_home_page_offer_feature_title_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito');
  CREATE TYPE "public"."enum_home_page_offer_feature_title_style_size" AS ENUM('design', 's', 'm', 'l', 'xl');
  CREATE TYPE "public"."enum_home_page_offer_feature_title_style_colour" AS ENUM('design', 'ink', 'blue', 'clay', 'sea', 'rust', 'orange');
  CREATE TYPE "public"."enum_home_page_faq_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito');
  CREATE TYPE "public"."enum_home_page_faq_style_size" AS ENUM('design', 's', 'm', 'l', 'xl');
  CREATE TYPE "public"."enum_home_page_faq_style_colour" AS ENUM('design', 'ink', 'blue', 'clay', 'sea', 'rust', 'orange');
  CREATE TYPE "public"."enum_home_page_closer_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito');
  CREATE TYPE "public"."enum_home_page_closer_style_size" AS ENUM('design', 's', 'm', 'l', 'xl');
  CREATE TYPE "public"."enum_home_page_closer_style_colour" AS ENUM('design', 'ink', 'blue', 'clay', 'sea', 'rust', 'orange');
  ALTER TYPE "public"."enum_roles_permissions_resource" ADD VALUE 'homePage' BEFORE 'home';
  CREATE TABLE "home_page_ticker_words" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"word" varchar NOT NULL
  );
  
  CREATE TABLE "home_page_offer_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"text" varchar NOT NULL,
  	"image_id" integer
  );
  
  CREATE TABLE "home_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_headline" varchar DEFAULT 'Learning that goes beyond the classroom.' NOT NULL,
  	"hero_leaf_word" varchar DEFAULT 'beyond',
  	"hero_style_font" "enum_home_page_hero_style_font" DEFAULT 'design',
  	"hero_style_size" "enum_home_page_hero_style_size" DEFAULT 'design',
  	"hero_style_colour" "enum_home_page_hero_style_colour" DEFAULT 'design',
  	"hero_primary_label" varchar DEFAULT 'Explore TerraLearn' NOT NULL,
  	"hero_primary_url" varchar DEFAULT '/explore' NOT NULL,
  	"hero_secondary_label" varchar DEFAULT 'Book a Demo',
  	"hero_secondary_url" varchar DEFAULT '/contact',
  	"hero_image_id" integer,
  	"hero_series_card_show" boolean DEFAULT true,
  	"hero_series_card_status" varchar DEFAULT 'Available now',
  	"hero_series_card_title" varchar DEFAULT 'The SDG Series',
  	"hero_series_card_button_label" varchar DEFAULT 'Watch preview',
  	"hero_series_card_button_url" varchar DEFAULT '/explore',
  	"ticker_show" boolean DEFAULT true,
  	"ticker_style_font" "enum_home_page_ticker_style_font" DEFAULT 'design',
  	"ticker_style_size" "enum_home_page_ticker_style_size" DEFAULT 'design',
  	"ticker_style_colour" "enum_home_page_ticker_style_colour" DEFAULT 'design',
  	"offer_show" boolean DEFAULT true,
  	"offer_eyebrow" varchar DEFAULT 'What we offer',
  	"offer_heading" varchar DEFAULT 'Everything a curious child needs, in one place' NOT NULL,
  	"offer_style_font" "enum_home_page_offer_style_font" DEFAULT 'design',
  	"offer_style_size" "enum_home_page_offer_style_size" DEFAULT 'design',
  	"offer_style_colour" "enum_home_page_offer_style_colour" DEFAULT 'design',
  	"offer_feature_title_style_font" "enum_home_page_offer_feature_title_style_font" DEFAULT 'design',
  	"offer_feature_title_style_size" "enum_home_page_offer_feature_title_style_size" DEFAULT 'design',
  	"offer_feature_title_style_colour" "enum_home_page_offer_feature_title_style_colour" DEFAULT 'design',
  	"faq_show" boolean DEFAULT true,
  	"faq_heading" varchar DEFAULT 'Frequently asked questions' NOT NULL,
  	"faq_style_font" "enum_home_page_faq_style_font" DEFAULT 'design',
  	"faq_style_size" "enum_home_page_faq_style_size" DEFAULT 'design',
  	"faq_style_colour" "enum_home_page_faq_style_colour" DEFAULT 'design',
  	"faq_max_items" numeric DEFAULT 6,
  	"faq_help_before" varchar DEFAULT 'Can’t find what you’re looking for? ',
  	"faq_help_label" varchar DEFAULT 'Send us a message',
  	"faq_help_url" varchar DEFAULT '/contact',
  	"faq_help_after" varchar DEFAULT ' and we’ll be happy to help.',
  	"closer_show" boolean DEFAULT true,
  	"closer_show_steam_blocks" boolean DEFAULT true,
  	"closer_heading" varchar DEFAULT 'Ready to take learning beyond the classroom?' NOT NULL,
  	"closer_style_font" "enum_home_page_closer_style_font" DEFAULT 'design',
  	"closer_style_size" "enum_home_page_closer_style_size" DEFAULT 'design',
  	"closer_style_colour" "enum_home_page_closer_style_colour" DEFAULT 'design',
  	"closer_primary_label" varchar DEFAULT 'Get started' NOT NULL,
  	"closer_primary_url" varchar DEFAULT '/get-involved' NOT NULL,
  	"closer_secondary_label" varchar DEFAULT 'Book a demo',
  	"closer_secondary_url" varchar DEFAULT '/contact',
  	"seo_meta_title" varchar DEFAULT 'TerraLearn',
  	"seo_meta_description" varchar DEFAULT 'TerraLearn makes environmental and developmental education engaging, accessible and relevant to young people through powerful stories and media.',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "home_page_ticker_words" ADD CONSTRAINT "home_page_ticker_words_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page_offer_features" ADD CONSTRAINT "home_page_offer_features_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_page_offer_features" ADD CONSTRAINT "home_page_offer_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_page" ADD CONSTRAINT "home_page_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "home_page_ticker_words_order_idx" ON "home_page_ticker_words" USING btree ("_order");
  CREATE INDEX "home_page_ticker_words_parent_id_idx" ON "home_page_ticker_words" USING btree ("_parent_id");
  CREATE INDEX "home_page_offer_features_order_idx" ON "home_page_offer_features" USING btree ("_order");
  CREATE INDEX "home_page_offer_features_parent_id_idx" ON "home_page_offer_features" USING btree ("_parent_id");
  CREATE INDEX "home_page_offer_features_image_idx" ON "home_page_offer_features" USING btree ("image_id");
  CREATE INDEX "home_page_hero_hero_image_idx" ON "home_page" USING btree ("hero_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "home_page_ticker_words" CASCADE;
  DROP TABLE "home_page_offer_features" CASCADE;
  DROP TABLE "home_page" CASCADE;
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE text;
  DROP TYPE "public"."enum_roles_permissions_resource";
  CREATE TYPE "public"."enum_roles_permissions_resource" AS ENUM('aboutPage', 'announcements', 'campaigns', 'categories', 'courses', 'events', 'faq', 'footer', 'home', 'inquiries', 'logos', 'media', 'navigation', 'pages', 'siteSettings', 'subscribers', 'testimonials', 'videos', 'waitlist');
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE "public"."enum_roles_permissions_resource" USING "resource"::"public"."enum_roles_permissions_resource";
  DROP TYPE "public"."enum_home_page_hero_style_font";
  DROP TYPE "public"."enum_home_page_hero_style_size";
  DROP TYPE "public"."enum_home_page_hero_style_colour";
  DROP TYPE "public"."enum_home_page_ticker_style_font";
  DROP TYPE "public"."enum_home_page_ticker_style_size";
  DROP TYPE "public"."enum_home_page_ticker_style_colour";
  DROP TYPE "public"."enum_home_page_offer_style_font";
  DROP TYPE "public"."enum_home_page_offer_style_size";
  DROP TYPE "public"."enum_home_page_offer_style_colour";
  DROP TYPE "public"."enum_home_page_offer_feature_title_style_font";
  DROP TYPE "public"."enum_home_page_offer_feature_title_style_size";
  DROP TYPE "public"."enum_home_page_offer_feature_title_style_colour";
  DROP TYPE "public"."enum_home_page_faq_style_font";
  DROP TYPE "public"."enum_home_page_faq_style_size";
  DROP TYPE "public"."enum_home_page_faq_style_colour";
  DROP TYPE "public"."enum_home_page_closer_style_font";
  DROP TYPE "public"."enum_home_page_closer_style_size";
  DROP TYPE "public"."enum_home_page_closer_style_colour";`)
}
