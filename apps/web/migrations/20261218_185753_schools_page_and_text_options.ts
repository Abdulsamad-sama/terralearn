import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_home_page_hero_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_home_page_hero_style_align" AS ENUM('design', 'left', 'center', 'right');
  CREATE TYPE "public"."enum_home_page_ticker_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_home_page_ticker_style_align" AS ENUM('design', 'left', 'center', 'right');
  CREATE TYPE "public"."enum_home_page_offer_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_home_page_offer_style_align" AS ENUM('design', 'left', 'center', 'right');
  CREATE TYPE "public"."enum_home_page_offer_feature_title_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_home_page_offer_feature_title_style_align" AS ENUM('design', 'left', 'center', 'right');
  CREATE TYPE "public"."enum_home_page_faq_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_home_page_faq_style_align" AS ENUM('design', 'left', 'center', 'right');
  CREATE TYPE "public"."enum_home_page_closer_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_home_page_closer_style_align" AS ENUM('design', 'left', 'center', 'right');
  CREATE TYPE "public"."enum_schools_page_schools_points_icon" AS ENUM('book', 'flask', 'bulb', 'chart', 'globe', 'people', 'film', 'layers', 'school', 'graduation', 'heart', 'sprout', 'puzzle', 'palette', 'calculator', 'atom', 'laptop', 'megaphone', 'recycle', 'star');
  CREATE TYPE "public"."enum_schools_page_schools_points_colour" AS ENUM('blue', 'green', 'orange', 'clay', 'rust');
  CREATE TYPE "public"."enum_schools_page_organisations_points_icon" AS ENUM('book', 'flask', 'bulb', 'chart', 'globe', 'people', 'film', 'layers', 'school', 'graduation', 'heart', 'sprout', 'puzzle', 'palette', 'calculator', 'atom', 'laptop', 'megaphone', 'recycle', 'star');
  CREATE TYPE "public"."enum_schools_page_organisations_points_colour" AS ENUM('blue', 'green', 'orange', 'clay', 'rust');
  CREATE TYPE "public"."enum_schools_page_hero_title_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito', 'bricolage', 'fredoka', 'baloo', 'quicksand', 'poppins', 'montserrat', 'inter', 'spaceGrotesk', 'geist', 'gelasio', 'playfair', 'lora', 'dmSerif', 'caveat', 'patrickHand');
  CREATE TYPE "public"."enum_schools_page_hero_title_style_size" AS ENUM('design', 'xs', 's', 'm', 'l', 'xl', 'xxl');
  CREATE TYPE "public"."enum_schools_page_hero_title_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_schools_page_hero_title_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  CREATE TYPE "public"."enum_schools_page_hero_title_style_align" AS ENUM('design', 'left', 'center', 'right');
  CREATE TYPE "public"."enum_schools_page_schools_heading_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito', 'bricolage', 'fredoka', 'baloo', 'quicksand', 'poppins', 'montserrat', 'inter', 'spaceGrotesk', 'geist', 'gelasio', 'playfair', 'lora', 'dmSerif', 'caveat', 'patrickHand');
  CREATE TYPE "public"."enum_schools_page_schools_heading_style_size" AS ENUM('design', 'xs', 's', 'm', 'l', 'xl', 'xxl');
  CREATE TYPE "public"."enum_schools_page_schools_heading_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_schools_page_schools_heading_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  CREATE TYPE "public"."enum_schools_page_schools_heading_style_align" AS ENUM('design', 'left', 'center', 'right');
  CREATE TYPE "public"."enum_schools_page_organisations_heading_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito', 'bricolage', 'fredoka', 'baloo', 'quicksand', 'poppins', 'montserrat', 'inter', 'spaceGrotesk', 'geist', 'gelasio', 'playfair', 'lora', 'dmSerif', 'caveat', 'patrickHand');
  CREATE TYPE "public"."enum_schools_page_organisations_heading_style_size" AS ENUM('design', 'xs', 's', 'm', 'l', 'xl', 'xxl');
  CREATE TYPE "public"."enum_schools_page_organisations_heading_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_schools_page_organisations_heading_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  CREATE TYPE "public"."enum_schools_page_organisations_heading_style_align" AS ENUM('design', 'left', 'center', 'right');
  CREATE TYPE "public"."enum_schools_page_closer_heading_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito', 'bricolage', 'fredoka', 'baloo', 'quicksand', 'poppins', 'montserrat', 'inter', 'spaceGrotesk', 'geist', 'gelasio', 'playfair', 'lora', 'dmSerif', 'caveat', 'patrickHand');
  CREATE TYPE "public"."enum_schools_page_closer_heading_style_size" AS ENUM('design', 'xs', 's', 'm', 'l', 'xl', 'xxl');
  CREATE TYPE "public"."enum_schools_page_closer_heading_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_schools_page_closer_heading_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  CREATE TYPE "public"."enum_schools_page_closer_heading_style_align" AS ENUM('design', 'left', 'center', 'right');
  ALTER TYPE "public"."enum_roles_permissions_resource" ADD VALUE 'schoolsPage' BEFORE 'siteSettings';
  ALTER TYPE "public"."enum_home_page_hero_style_font" ADD VALUE 'bricolage';
  ALTER TYPE "public"."enum_home_page_hero_style_font" ADD VALUE 'fredoka';
  ALTER TYPE "public"."enum_home_page_hero_style_font" ADD VALUE 'baloo';
  ALTER TYPE "public"."enum_home_page_hero_style_font" ADD VALUE 'quicksand';
  ALTER TYPE "public"."enum_home_page_hero_style_font" ADD VALUE 'poppins';
  ALTER TYPE "public"."enum_home_page_hero_style_font" ADD VALUE 'montserrat';
  ALTER TYPE "public"."enum_home_page_hero_style_font" ADD VALUE 'inter';
  ALTER TYPE "public"."enum_home_page_hero_style_font" ADD VALUE 'spaceGrotesk';
  ALTER TYPE "public"."enum_home_page_hero_style_font" ADD VALUE 'geist';
  ALTER TYPE "public"."enum_home_page_hero_style_font" ADD VALUE 'gelasio';
  ALTER TYPE "public"."enum_home_page_hero_style_font" ADD VALUE 'playfair';
  ALTER TYPE "public"."enum_home_page_hero_style_font" ADD VALUE 'lora';
  ALTER TYPE "public"."enum_home_page_hero_style_font" ADD VALUE 'dmSerif';
  ALTER TYPE "public"."enum_home_page_hero_style_font" ADD VALUE 'caveat';
  ALTER TYPE "public"."enum_home_page_hero_style_font" ADD VALUE 'patrickHand';
  ALTER TYPE "public"."enum_home_page_hero_style_size" ADD VALUE 'xs' BEFORE 's';
  ALTER TYPE "public"."enum_home_page_hero_style_size" ADD VALUE 'xxl';
  ALTER TYPE "public"."enum_home_page_ticker_style_font" ADD VALUE 'bricolage';
  ALTER TYPE "public"."enum_home_page_ticker_style_font" ADD VALUE 'fredoka';
  ALTER TYPE "public"."enum_home_page_ticker_style_font" ADD VALUE 'baloo';
  ALTER TYPE "public"."enum_home_page_ticker_style_font" ADD VALUE 'quicksand';
  ALTER TYPE "public"."enum_home_page_ticker_style_font" ADD VALUE 'poppins';
  ALTER TYPE "public"."enum_home_page_ticker_style_font" ADD VALUE 'montserrat';
  ALTER TYPE "public"."enum_home_page_ticker_style_font" ADD VALUE 'inter';
  ALTER TYPE "public"."enum_home_page_ticker_style_font" ADD VALUE 'spaceGrotesk';
  ALTER TYPE "public"."enum_home_page_ticker_style_font" ADD VALUE 'geist';
  ALTER TYPE "public"."enum_home_page_ticker_style_font" ADD VALUE 'gelasio';
  ALTER TYPE "public"."enum_home_page_ticker_style_font" ADD VALUE 'playfair';
  ALTER TYPE "public"."enum_home_page_ticker_style_font" ADD VALUE 'lora';
  ALTER TYPE "public"."enum_home_page_ticker_style_font" ADD VALUE 'dmSerif';
  ALTER TYPE "public"."enum_home_page_ticker_style_font" ADD VALUE 'caveat';
  ALTER TYPE "public"."enum_home_page_ticker_style_font" ADD VALUE 'patrickHand';
  ALTER TYPE "public"."enum_home_page_ticker_style_size" ADD VALUE 'xs' BEFORE 's';
  ALTER TYPE "public"."enum_home_page_ticker_style_size" ADD VALUE 'xxl';
  ALTER TYPE "public"."enum_home_page_offer_style_font" ADD VALUE 'bricolage';
  ALTER TYPE "public"."enum_home_page_offer_style_font" ADD VALUE 'fredoka';
  ALTER TYPE "public"."enum_home_page_offer_style_font" ADD VALUE 'baloo';
  ALTER TYPE "public"."enum_home_page_offer_style_font" ADD VALUE 'quicksand';
  ALTER TYPE "public"."enum_home_page_offer_style_font" ADD VALUE 'poppins';
  ALTER TYPE "public"."enum_home_page_offer_style_font" ADD VALUE 'montserrat';
  ALTER TYPE "public"."enum_home_page_offer_style_font" ADD VALUE 'inter';
  ALTER TYPE "public"."enum_home_page_offer_style_font" ADD VALUE 'spaceGrotesk';
  ALTER TYPE "public"."enum_home_page_offer_style_font" ADD VALUE 'geist';
  ALTER TYPE "public"."enum_home_page_offer_style_font" ADD VALUE 'gelasio';
  ALTER TYPE "public"."enum_home_page_offer_style_font" ADD VALUE 'playfair';
  ALTER TYPE "public"."enum_home_page_offer_style_font" ADD VALUE 'lora';
  ALTER TYPE "public"."enum_home_page_offer_style_font" ADD VALUE 'dmSerif';
  ALTER TYPE "public"."enum_home_page_offer_style_font" ADD VALUE 'caveat';
  ALTER TYPE "public"."enum_home_page_offer_style_font" ADD VALUE 'patrickHand';
  ALTER TYPE "public"."enum_home_page_offer_style_size" ADD VALUE 'xs' BEFORE 's';
  ALTER TYPE "public"."enum_home_page_offer_style_size" ADD VALUE 'xxl';
  ALTER TYPE "public"."enum_home_page_offer_feature_title_style_font" ADD VALUE 'bricolage';
  ALTER TYPE "public"."enum_home_page_offer_feature_title_style_font" ADD VALUE 'fredoka';
  ALTER TYPE "public"."enum_home_page_offer_feature_title_style_font" ADD VALUE 'baloo';
  ALTER TYPE "public"."enum_home_page_offer_feature_title_style_font" ADD VALUE 'quicksand';
  ALTER TYPE "public"."enum_home_page_offer_feature_title_style_font" ADD VALUE 'poppins';
  ALTER TYPE "public"."enum_home_page_offer_feature_title_style_font" ADD VALUE 'montserrat';
  ALTER TYPE "public"."enum_home_page_offer_feature_title_style_font" ADD VALUE 'inter';
  ALTER TYPE "public"."enum_home_page_offer_feature_title_style_font" ADD VALUE 'spaceGrotesk';
  ALTER TYPE "public"."enum_home_page_offer_feature_title_style_font" ADD VALUE 'geist';
  ALTER TYPE "public"."enum_home_page_offer_feature_title_style_font" ADD VALUE 'gelasio';
  ALTER TYPE "public"."enum_home_page_offer_feature_title_style_font" ADD VALUE 'playfair';
  ALTER TYPE "public"."enum_home_page_offer_feature_title_style_font" ADD VALUE 'lora';
  ALTER TYPE "public"."enum_home_page_offer_feature_title_style_font" ADD VALUE 'dmSerif';
  ALTER TYPE "public"."enum_home_page_offer_feature_title_style_font" ADD VALUE 'caveat';
  ALTER TYPE "public"."enum_home_page_offer_feature_title_style_font" ADD VALUE 'patrickHand';
  ALTER TYPE "public"."enum_home_page_offer_feature_title_style_size" ADD VALUE 'xs' BEFORE 's';
  ALTER TYPE "public"."enum_home_page_offer_feature_title_style_size" ADD VALUE 'xxl';
  ALTER TYPE "public"."enum_home_page_faq_style_font" ADD VALUE 'bricolage';
  ALTER TYPE "public"."enum_home_page_faq_style_font" ADD VALUE 'fredoka';
  ALTER TYPE "public"."enum_home_page_faq_style_font" ADD VALUE 'baloo';
  ALTER TYPE "public"."enum_home_page_faq_style_font" ADD VALUE 'quicksand';
  ALTER TYPE "public"."enum_home_page_faq_style_font" ADD VALUE 'poppins';
  ALTER TYPE "public"."enum_home_page_faq_style_font" ADD VALUE 'montserrat';
  ALTER TYPE "public"."enum_home_page_faq_style_font" ADD VALUE 'inter';
  ALTER TYPE "public"."enum_home_page_faq_style_font" ADD VALUE 'spaceGrotesk';
  ALTER TYPE "public"."enum_home_page_faq_style_font" ADD VALUE 'geist';
  ALTER TYPE "public"."enum_home_page_faq_style_font" ADD VALUE 'gelasio';
  ALTER TYPE "public"."enum_home_page_faq_style_font" ADD VALUE 'playfair';
  ALTER TYPE "public"."enum_home_page_faq_style_font" ADD VALUE 'lora';
  ALTER TYPE "public"."enum_home_page_faq_style_font" ADD VALUE 'dmSerif';
  ALTER TYPE "public"."enum_home_page_faq_style_font" ADD VALUE 'caveat';
  ALTER TYPE "public"."enum_home_page_faq_style_font" ADD VALUE 'patrickHand';
  ALTER TYPE "public"."enum_home_page_faq_style_size" ADD VALUE 'xs' BEFORE 's';
  ALTER TYPE "public"."enum_home_page_faq_style_size" ADD VALUE 'xxl';
  ALTER TYPE "public"."enum_home_page_closer_style_font" ADD VALUE 'bricolage';
  ALTER TYPE "public"."enum_home_page_closer_style_font" ADD VALUE 'fredoka';
  ALTER TYPE "public"."enum_home_page_closer_style_font" ADD VALUE 'baloo';
  ALTER TYPE "public"."enum_home_page_closer_style_font" ADD VALUE 'quicksand';
  ALTER TYPE "public"."enum_home_page_closer_style_font" ADD VALUE 'poppins';
  ALTER TYPE "public"."enum_home_page_closer_style_font" ADD VALUE 'montserrat';
  ALTER TYPE "public"."enum_home_page_closer_style_font" ADD VALUE 'inter';
  ALTER TYPE "public"."enum_home_page_closer_style_font" ADD VALUE 'spaceGrotesk';
  ALTER TYPE "public"."enum_home_page_closer_style_font" ADD VALUE 'geist';
  ALTER TYPE "public"."enum_home_page_closer_style_font" ADD VALUE 'gelasio';
  ALTER TYPE "public"."enum_home_page_closer_style_font" ADD VALUE 'playfair';
  ALTER TYPE "public"."enum_home_page_closer_style_font" ADD VALUE 'lora';
  ALTER TYPE "public"."enum_home_page_closer_style_font" ADD VALUE 'dmSerif';
  ALTER TYPE "public"."enum_home_page_closer_style_font" ADD VALUE 'caveat';
  ALTER TYPE "public"."enum_home_page_closer_style_font" ADD VALUE 'patrickHand';
  ALTER TYPE "public"."enum_home_page_closer_style_size" ADD VALUE 'xs' BEFORE 's';
  ALTER TYPE "public"."enum_home_page_closer_style_size" ADD VALUE 'xxl';
  CREATE TABLE "schools_page_schools_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_schools_page_schools_points_icon" DEFAULT 'star' NOT NULL,
  	"colour" "enum_schools_page_schools_points_colour" DEFAULT 'blue' NOT NULL,
  	"title" varchar NOT NULL,
  	"text" jsonb NOT NULL
  );
  
  CREATE TABLE "schools_page_organisations_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_schools_page_organisations_points_icon" DEFAULT 'star' NOT NULL,
  	"colour" "enum_schools_page_organisations_points_colour" DEFAULT 'blue' NOT NULL,
  	"title" varchar NOT NULL,
  	"text" jsonb NOT NULL
  );
  
  CREATE TABLE "schools_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_title" jsonb NOT NULL,
  	"hero_title_style_font" "enum_schools_page_hero_title_style_font" DEFAULT 'design',
  	"hero_title_style_size" "enum_schools_page_hero_title_style_size" DEFAULT 'design',
  	"hero_title_style_weight" "enum_schools_page_hero_title_style_weight" DEFAULT 'design',
  	"hero_title_style_colour" "enum_schools_page_hero_title_style_colour" DEFAULT 'design',
  	"hero_title_style_align" "enum_schools_page_hero_title_style_align" DEFAULT 'design',
  	"hero_title_style_italic" boolean DEFAULT false,
  	"hero_title_style_underline" boolean DEFAULT false,
  	"hero_lead" jsonb,
  	"hero_text" jsonb,
  	"hero_primary_label" varchar DEFAULT 'Book a Demo' NOT NULL,
  	"hero_primary_url" varchar DEFAULT '/contact' NOT NULL,
  	"hero_secondary_label" varchar DEFAULT 'Partner with Us',
  	"hero_secondary_url" varchar DEFAULT '/partners#for-organisations',
  	"schools_show" boolean DEFAULT true,
  	"schools_label" varchar DEFAULT 'For Schools',
  	"schools_heading" jsonb NOT NULL,
  	"schools_heading_style_font" "enum_schools_page_schools_heading_style_font" DEFAULT 'design',
  	"schools_heading_style_size" "enum_schools_page_schools_heading_style_size" DEFAULT 'design',
  	"schools_heading_style_weight" "enum_schools_page_schools_heading_style_weight" DEFAULT 'design',
  	"schools_heading_style_colour" "enum_schools_page_schools_heading_style_colour" DEFAULT 'design',
  	"schools_heading_style_align" "enum_schools_page_schools_heading_style_align" DEFAULT 'design',
  	"schools_heading_style_italic" boolean DEFAULT false,
  	"schools_heading_style_underline" boolean DEFAULT false,
  	"schools_intro" jsonb,
  	"schools_extra_heading" jsonb,
  	"schools_extra_text" jsonb,
  	"schools_show_picture" boolean DEFAULT true,
  	"schools_picture_id" integer,
  	"schools_button_label" varchar DEFAULT 'Bring TerraLearn to Your School',
  	"schools_button_url" varchar DEFAULT '/contact',
  	"organisations_show" boolean DEFAULT true,
  	"organisations_label" varchar DEFAULT 'For Organisations',
  	"organisations_heading" jsonb NOT NULL,
  	"organisations_heading_style_font" "enum_schools_page_organisations_heading_style_font" DEFAULT 'design',
  	"organisations_heading_style_size" "enum_schools_page_organisations_heading_style_size" DEFAULT 'design',
  	"organisations_heading_style_weight" "enum_schools_page_organisations_heading_style_weight" DEFAULT 'design',
  	"organisations_heading_style_colour" "enum_schools_page_organisations_heading_style_colour" DEFAULT 'design',
  	"organisations_heading_style_align" "enum_schools_page_organisations_heading_style_align" DEFAULT 'design',
  	"organisations_heading_style_italic" boolean DEFAULT false,
  	"organisations_heading_style_underline" boolean DEFAULT false,
  	"organisations_intro" jsonb,
  	"organisations_extra_heading" jsonb,
  	"organisations_extra_text" jsonb,
  	"organisations_show_picture" boolean DEFAULT true,
  	"organisations_picture_id" integer,
  	"organisations_button_label" varchar DEFAULT 'Explore Partnership Opportunities',
  	"organisations_button_url" varchar DEFAULT '/get-involved',
  	"closer_show" boolean DEFAULT true,
  	"closer_heading" jsonb NOT NULL,
  	"closer_heading_style_font" "enum_schools_page_closer_heading_style_font" DEFAULT 'design',
  	"closer_heading_style_size" "enum_schools_page_closer_heading_style_size" DEFAULT 'design',
  	"closer_heading_style_weight" "enum_schools_page_closer_heading_style_weight" DEFAULT 'design',
  	"closer_heading_style_colour" "enum_schools_page_closer_heading_style_colour" DEFAULT 'design',
  	"closer_heading_style_align" "enum_schools_page_closer_heading_style_align" DEFAULT 'design',
  	"closer_heading_style_italic" boolean DEFAULT false,
  	"closer_heading_style_underline" boolean DEFAULT false,
  	"closer_text" jsonb,
  	"closer_button_label" varchar DEFAULT 'Request a Meeting' NOT NULL,
  	"closer_button_url" varchar DEFAULT '/contact' NOT NULL,
  	"closer_show_picture" boolean DEFAULT true,
  	"closer_picture_id" integer,
  	"seo_meta_title" varchar DEFAULT 'Schools & Organisations',
  	"seo_meta_description" varchar DEFAULT 'Curriculum-linked animated series and interactive STEAM resources for schools, NGOs, foundations and other organisations. Book a demo with TerraLearn.',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  -- allow-destructive: rebuild the six home_page colour enums with the new colours; every old value is kept, so saved colours carry over through the text cast
  ALTER TABLE "home_page" ALTER COLUMN "hero_style_colour" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "hero_style_colour" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_hero_style_colour";
  CREATE TYPE "public"."enum_home_page_hero_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  ALTER TABLE "home_page" ALTER COLUMN "hero_style_colour" SET DEFAULT 'design'::"public"."enum_home_page_hero_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "hero_style_colour" SET DATA TYPE "public"."enum_home_page_hero_style_colour" USING "hero_style_colour"::"public"."enum_home_page_hero_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "ticker_style_colour" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "ticker_style_colour" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_ticker_style_colour";
  CREATE TYPE "public"."enum_home_page_ticker_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  ALTER TABLE "home_page" ALTER COLUMN "ticker_style_colour" SET DEFAULT 'design'::"public"."enum_home_page_ticker_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "ticker_style_colour" SET DATA TYPE "public"."enum_home_page_ticker_style_colour" USING "ticker_style_colour"::"public"."enum_home_page_ticker_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "offer_style_colour" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "offer_style_colour" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_offer_style_colour";
  CREATE TYPE "public"."enum_home_page_offer_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  ALTER TABLE "home_page" ALTER COLUMN "offer_style_colour" SET DEFAULT 'design'::"public"."enum_home_page_offer_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "offer_style_colour" SET DATA TYPE "public"."enum_home_page_offer_style_colour" USING "offer_style_colour"::"public"."enum_home_page_offer_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "offer_feature_title_style_colour" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "offer_feature_title_style_colour" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_offer_feature_title_style_colour";
  CREATE TYPE "public"."enum_home_page_offer_feature_title_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  ALTER TABLE "home_page" ALTER COLUMN "offer_feature_title_style_colour" SET DEFAULT 'design'::"public"."enum_home_page_offer_feature_title_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "offer_feature_title_style_colour" SET DATA TYPE "public"."enum_home_page_offer_feature_title_style_colour" USING "offer_feature_title_style_colour"::"public"."enum_home_page_offer_feature_title_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "faq_style_colour" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "faq_style_colour" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_faq_style_colour";
  CREATE TYPE "public"."enum_home_page_faq_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  ALTER TABLE "home_page" ALTER COLUMN "faq_style_colour" SET DEFAULT 'design'::"public"."enum_home_page_faq_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "faq_style_colour" SET DATA TYPE "public"."enum_home_page_faq_style_colour" USING "faq_style_colour"::"public"."enum_home_page_faq_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "closer_style_colour" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "closer_style_colour" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_closer_style_colour";
  CREATE TYPE "public"."enum_home_page_closer_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  ALTER TABLE "home_page" ALTER COLUMN "closer_style_colour" SET DEFAULT 'design'::"public"."enum_home_page_closer_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "closer_style_colour" SET DATA TYPE "public"."enum_home_page_closer_style_colour" USING "closer_style_colour"::"public"."enum_home_page_closer_style_colour";
  ALTER TABLE "home_page" ADD COLUMN "hero_style_weight" "enum_home_page_hero_style_weight" DEFAULT 'design';
  ALTER TABLE "home_page" ADD COLUMN "hero_style_align" "enum_home_page_hero_style_align" DEFAULT 'design';
  ALTER TABLE "home_page" ADD COLUMN "hero_style_italic" boolean DEFAULT false;
  ALTER TABLE "home_page" ADD COLUMN "hero_style_underline" boolean DEFAULT false;
  ALTER TABLE "home_page" ADD COLUMN "ticker_style_weight" "enum_home_page_ticker_style_weight" DEFAULT 'design';
  ALTER TABLE "home_page" ADD COLUMN "ticker_style_align" "enum_home_page_ticker_style_align" DEFAULT 'design';
  ALTER TABLE "home_page" ADD COLUMN "ticker_style_italic" boolean DEFAULT false;
  ALTER TABLE "home_page" ADD COLUMN "ticker_style_underline" boolean DEFAULT false;
  ALTER TABLE "home_page" ADD COLUMN "offer_style_weight" "enum_home_page_offer_style_weight" DEFAULT 'design';
  ALTER TABLE "home_page" ADD COLUMN "offer_style_align" "enum_home_page_offer_style_align" DEFAULT 'design';
  ALTER TABLE "home_page" ADD COLUMN "offer_style_italic" boolean DEFAULT false;
  ALTER TABLE "home_page" ADD COLUMN "offer_style_underline" boolean DEFAULT false;
  ALTER TABLE "home_page" ADD COLUMN "offer_feature_title_style_weight" "enum_home_page_offer_feature_title_style_weight" DEFAULT 'design';
  ALTER TABLE "home_page" ADD COLUMN "offer_feature_title_style_align" "enum_home_page_offer_feature_title_style_align" DEFAULT 'design';
  ALTER TABLE "home_page" ADD COLUMN "offer_feature_title_style_italic" boolean DEFAULT false;
  ALTER TABLE "home_page" ADD COLUMN "offer_feature_title_style_underline" boolean DEFAULT false;
  ALTER TABLE "home_page" ADD COLUMN "faq_style_weight" "enum_home_page_faq_style_weight" DEFAULT 'design';
  ALTER TABLE "home_page" ADD COLUMN "faq_style_align" "enum_home_page_faq_style_align" DEFAULT 'design';
  ALTER TABLE "home_page" ADD COLUMN "faq_style_italic" boolean DEFAULT false;
  ALTER TABLE "home_page" ADD COLUMN "faq_style_underline" boolean DEFAULT false;
  ALTER TABLE "home_page" ADD COLUMN "closer_style_weight" "enum_home_page_closer_style_weight" DEFAULT 'design';
  ALTER TABLE "home_page" ADD COLUMN "closer_style_align" "enum_home_page_closer_style_align" DEFAULT 'design';
  ALTER TABLE "home_page" ADD COLUMN "closer_style_italic" boolean DEFAULT false;
  ALTER TABLE "home_page" ADD COLUMN "closer_style_underline" boolean DEFAULT false;
  ALTER TABLE "schools_page_schools_points" ADD CONSTRAINT "schools_page_schools_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."schools_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "schools_page_organisations_points" ADD CONSTRAINT "schools_page_organisations_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."schools_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "schools_page" ADD CONSTRAINT "schools_page_schools_picture_id_media_id_fk" FOREIGN KEY ("schools_picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "schools_page" ADD CONSTRAINT "schools_page_organisations_picture_id_media_id_fk" FOREIGN KEY ("organisations_picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "schools_page" ADD CONSTRAINT "schools_page_closer_picture_id_media_id_fk" FOREIGN KEY ("closer_picture_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "schools_page_schools_points_order_idx" ON "schools_page_schools_points" USING btree ("_order");
  CREATE INDEX "schools_page_schools_points_parent_id_idx" ON "schools_page_schools_points" USING btree ("_parent_id");
  CREATE INDEX "schools_page_organisations_points_order_idx" ON "schools_page_organisations_points" USING btree ("_order");
  CREATE INDEX "schools_page_organisations_points_parent_id_idx" ON "schools_page_organisations_points" USING btree ("_parent_id");
  CREATE INDEX "schools_page_schools_schools_picture_idx" ON "schools_page" USING btree ("schools_picture_id");
  CREATE INDEX "schools_page_organisations_organisations_picture_idx" ON "schools_page" USING btree ("organisations_picture_id");
  CREATE INDEX "schools_page_closer_closer_picture_idx" ON "schools_page" USING btree ("closer_picture_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "schools_page_schools_points" CASCADE;
  DROP TABLE "schools_page_organisations_points" CASCADE;
  DROP TABLE "schools_page" CASCADE;
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE text;
  DROP TYPE "public"."enum_roles_permissions_resource";
  CREATE TYPE "public"."enum_roles_permissions_resource" AS ENUM('aboutPage', 'announcements', 'campaigns', 'categories', 'courses', 'events', 'faq', 'footer', 'homePage', 'home', 'inquiries', 'logos', 'media', 'navigation', 'pages', 'siteSettings', 'subscribers', 'testimonials', 'videos', 'waitlist');
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE "public"."enum_roles_permissions_resource" USING "resource"::"public"."enum_roles_permissions_resource";
  ALTER TABLE "home_page" ALTER COLUMN "hero_style_font" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "hero_style_font" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_hero_style_font";
  CREATE TYPE "public"."enum_home_page_hero_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito');
  ALTER TABLE "home_page" ALTER COLUMN "hero_style_font" SET DEFAULT 'design'::"public"."enum_home_page_hero_style_font";
  ALTER TABLE "home_page" ALTER COLUMN "hero_style_font" SET DATA TYPE "public"."enum_home_page_hero_style_font" USING "hero_style_font"::"public"."enum_home_page_hero_style_font";
  ALTER TABLE "home_page" ALTER COLUMN "hero_style_size" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "hero_style_size" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_hero_style_size";
  CREATE TYPE "public"."enum_home_page_hero_style_size" AS ENUM('design', 's', 'm', 'l', 'xl');
  ALTER TABLE "home_page" ALTER COLUMN "hero_style_size" SET DEFAULT 'design'::"public"."enum_home_page_hero_style_size";
  ALTER TABLE "home_page" ALTER COLUMN "hero_style_size" SET DATA TYPE "public"."enum_home_page_hero_style_size" USING "hero_style_size"::"public"."enum_home_page_hero_style_size";
  ALTER TABLE "home_page" ALTER COLUMN "hero_style_colour" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "hero_style_colour" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_hero_style_colour";
  CREATE TYPE "public"."enum_home_page_hero_style_colour" AS ENUM('design', 'ink', 'blue', 'clay', 'sea', 'rust', 'orange');
  ALTER TABLE "home_page" ALTER COLUMN "hero_style_colour" SET DEFAULT 'design'::"public"."enum_home_page_hero_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "hero_style_colour" SET DATA TYPE "public"."enum_home_page_hero_style_colour" USING "hero_style_colour"::"public"."enum_home_page_hero_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "ticker_style_font" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "ticker_style_font" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_ticker_style_font";
  CREATE TYPE "public"."enum_home_page_ticker_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito');
  ALTER TABLE "home_page" ALTER COLUMN "ticker_style_font" SET DEFAULT 'design'::"public"."enum_home_page_ticker_style_font";
  ALTER TABLE "home_page" ALTER COLUMN "ticker_style_font" SET DATA TYPE "public"."enum_home_page_ticker_style_font" USING "ticker_style_font"::"public"."enum_home_page_ticker_style_font";
  ALTER TABLE "home_page" ALTER COLUMN "ticker_style_size" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "ticker_style_size" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_ticker_style_size";
  CREATE TYPE "public"."enum_home_page_ticker_style_size" AS ENUM('design', 's', 'm', 'l', 'xl');
  ALTER TABLE "home_page" ALTER COLUMN "ticker_style_size" SET DEFAULT 'design'::"public"."enum_home_page_ticker_style_size";
  ALTER TABLE "home_page" ALTER COLUMN "ticker_style_size" SET DATA TYPE "public"."enum_home_page_ticker_style_size" USING "ticker_style_size"::"public"."enum_home_page_ticker_style_size";
  ALTER TABLE "home_page" ALTER COLUMN "ticker_style_colour" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "ticker_style_colour" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_ticker_style_colour";
  CREATE TYPE "public"."enum_home_page_ticker_style_colour" AS ENUM('design', 'ink', 'blue', 'clay', 'sea', 'rust', 'orange');
  ALTER TABLE "home_page" ALTER COLUMN "ticker_style_colour" SET DEFAULT 'design'::"public"."enum_home_page_ticker_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "ticker_style_colour" SET DATA TYPE "public"."enum_home_page_ticker_style_colour" USING "ticker_style_colour"::"public"."enum_home_page_ticker_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "offer_style_font" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "offer_style_font" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_offer_style_font";
  CREATE TYPE "public"."enum_home_page_offer_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito');
  ALTER TABLE "home_page" ALTER COLUMN "offer_style_font" SET DEFAULT 'design'::"public"."enum_home_page_offer_style_font";
  ALTER TABLE "home_page" ALTER COLUMN "offer_style_font" SET DATA TYPE "public"."enum_home_page_offer_style_font" USING "offer_style_font"::"public"."enum_home_page_offer_style_font";
  ALTER TABLE "home_page" ALTER COLUMN "offer_style_size" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "offer_style_size" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_offer_style_size";
  CREATE TYPE "public"."enum_home_page_offer_style_size" AS ENUM('design', 's', 'm', 'l', 'xl');
  ALTER TABLE "home_page" ALTER COLUMN "offer_style_size" SET DEFAULT 'design'::"public"."enum_home_page_offer_style_size";
  ALTER TABLE "home_page" ALTER COLUMN "offer_style_size" SET DATA TYPE "public"."enum_home_page_offer_style_size" USING "offer_style_size"::"public"."enum_home_page_offer_style_size";
  ALTER TABLE "home_page" ALTER COLUMN "offer_style_colour" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "offer_style_colour" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_offer_style_colour";
  CREATE TYPE "public"."enum_home_page_offer_style_colour" AS ENUM('design', 'ink', 'blue', 'clay', 'sea', 'rust', 'orange');
  ALTER TABLE "home_page" ALTER COLUMN "offer_style_colour" SET DEFAULT 'design'::"public"."enum_home_page_offer_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "offer_style_colour" SET DATA TYPE "public"."enum_home_page_offer_style_colour" USING "offer_style_colour"::"public"."enum_home_page_offer_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "offer_feature_title_style_font" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "offer_feature_title_style_font" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_offer_feature_title_style_font";
  CREATE TYPE "public"."enum_home_page_offer_feature_title_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito');
  ALTER TABLE "home_page" ALTER COLUMN "offer_feature_title_style_font" SET DEFAULT 'design'::"public"."enum_home_page_offer_feature_title_style_font";
  ALTER TABLE "home_page" ALTER COLUMN "offer_feature_title_style_font" SET DATA TYPE "public"."enum_home_page_offer_feature_title_style_font" USING "offer_feature_title_style_font"::"public"."enum_home_page_offer_feature_title_style_font";
  ALTER TABLE "home_page" ALTER COLUMN "offer_feature_title_style_size" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "offer_feature_title_style_size" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_offer_feature_title_style_size";
  CREATE TYPE "public"."enum_home_page_offer_feature_title_style_size" AS ENUM('design', 's', 'm', 'l', 'xl');
  ALTER TABLE "home_page" ALTER COLUMN "offer_feature_title_style_size" SET DEFAULT 'design'::"public"."enum_home_page_offer_feature_title_style_size";
  ALTER TABLE "home_page" ALTER COLUMN "offer_feature_title_style_size" SET DATA TYPE "public"."enum_home_page_offer_feature_title_style_size" USING "offer_feature_title_style_size"::"public"."enum_home_page_offer_feature_title_style_size";
  ALTER TABLE "home_page" ALTER COLUMN "offer_feature_title_style_colour" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "offer_feature_title_style_colour" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_offer_feature_title_style_colour";
  CREATE TYPE "public"."enum_home_page_offer_feature_title_style_colour" AS ENUM('design', 'ink', 'blue', 'clay', 'sea', 'rust', 'orange');
  ALTER TABLE "home_page" ALTER COLUMN "offer_feature_title_style_colour" SET DEFAULT 'design'::"public"."enum_home_page_offer_feature_title_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "offer_feature_title_style_colour" SET DATA TYPE "public"."enum_home_page_offer_feature_title_style_colour" USING "offer_feature_title_style_colour"::"public"."enum_home_page_offer_feature_title_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "faq_style_font" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "faq_style_font" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_faq_style_font";
  CREATE TYPE "public"."enum_home_page_faq_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito');
  ALTER TABLE "home_page" ALTER COLUMN "faq_style_font" SET DEFAULT 'design'::"public"."enum_home_page_faq_style_font";
  ALTER TABLE "home_page" ALTER COLUMN "faq_style_font" SET DATA TYPE "public"."enum_home_page_faq_style_font" USING "faq_style_font"::"public"."enum_home_page_faq_style_font";
  ALTER TABLE "home_page" ALTER COLUMN "faq_style_size" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "faq_style_size" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_faq_style_size";
  CREATE TYPE "public"."enum_home_page_faq_style_size" AS ENUM('design', 's', 'm', 'l', 'xl');
  ALTER TABLE "home_page" ALTER COLUMN "faq_style_size" SET DEFAULT 'design'::"public"."enum_home_page_faq_style_size";
  ALTER TABLE "home_page" ALTER COLUMN "faq_style_size" SET DATA TYPE "public"."enum_home_page_faq_style_size" USING "faq_style_size"::"public"."enum_home_page_faq_style_size";
  ALTER TABLE "home_page" ALTER COLUMN "faq_style_colour" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "faq_style_colour" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_faq_style_colour";
  CREATE TYPE "public"."enum_home_page_faq_style_colour" AS ENUM('design', 'ink', 'blue', 'clay', 'sea', 'rust', 'orange');
  ALTER TABLE "home_page" ALTER COLUMN "faq_style_colour" SET DEFAULT 'design'::"public"."enum_home_page_faq_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "faq_style_colour" SET DATA TYPE "public"."enum_home_page_faq_style_colour" USING "faq_style_colour"::"public"."enum_home_page_faq_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "closer_style_font" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "closer_style_font" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_closer_style_font";
  CREATE TYPE "public"."enum_home_page_closer_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito');
  ALTER TABLE "home_page" ALTER COLUMN "closer_style_font" SET DEFAULT 'design'::"public"."enum_home_page_closer_style_font";
  ALTER TABLE "home_page" ALTER COLUMN "closer_style_font" SET DATA TYPE "public"."enum_home_page_closer_style_font" USING "closer_style_font"::"public"."enum_home_page_closer_style_font";
  ALTER TABLE "home_page" ALTER COLUMN "closer_style_size" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "closer_style_size" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_closer_style_size";
  CREATE TYPE "public"."enum_home_page_closer_style_size" AS ENUM('design', 's', 'm', 'l', 'xl');
  ALTER TABLE "home_page" ALTER COLUMN "closer_style_size" SET DEFAULT 'design'::"public"."enum_home_page_closer_style_size";
  ALTER TABLE "home_page" ALTER COLUMN "closer_style_size" SET DATA TYPE "public"."enum_home_page_closer_style_size" USING "closer_style_size"::"public"."enum_home_page_closer_style_size";
  ALTER TABLE "home_page" ALTER COLUMN "closer_style_colour" SET DATA TYPE text;
  ALTER TABLE "home_page" ALTER COLUMN "closer_style_colour" SET DEFAULT 'design'::text;
  DROP TYPE "public"."enum_home_page_closer_style_colour";
  CREATE TYPE "public"."enum_home_page_closer_style_colour" AS ENUM('design', 'ink', 'blue', 'clay', 'sea', 'rust', 'orange');
  ALTER TABLE "home_page" ALTER COLUMN "closer_style_colour" SET DEFAULT 'design'::"public"."enum_home_page_closer_style_colour";
  ALTER TABLE "home_page" ALTER COLUMN "closer_style_colour" SET DATA TYPE "public"."enum_home_page_closer_style_colour" USING "closer_style_colour"::"public"."enum_home_page_closer_style_colour";
  ALTER TABLE "home_page" DROP COLUMN "hero_style_weight";
  ALTER TABLE "home_page" DROP COLUMN "hero_style_align";
  ALTER TABLE "home_page" DROP COLUMN "hero_style_italic";
  ALTER TABLE "home_page" DROP COLUMN "hero_style_underline";
  ALTER TABLE "home_page" DROP COLUMN "ticker_style_weight";
  ALTER TABLE "home_page" DROP COLUMN "ticker_style_align";
  ALTER TABLE "home_page" DROP COLUMN "ticker_style_italic";
  ALTER TABLE "home_page" DROP COLUMN "ticker_style_underline";
  ALTER TABLE "home_page" DROP COLUMN "offer_style_weight";
  ALTER TABLE "home_page" DROP COLUMN "offer_style_align";
  ALTER TABLE "home_page" DROP COLUMN "offer_style_italic";
  ALTER TABLE "home_page" DROP COLUMN "offer_style_underline";
  ALTER TABLE "home_page" DROP COLUMN "offer_feature_title_style_weight";
  ALTER TABLE "home_page" DROP COLUMN "offer_feature_title_style_align";
  ALTER TABLE "home_page" DROP COLUMN "offer_feature_title_style_italic";
  ALTER TABLE "home_page" DROP COLUMN "offer_feature_title_style_underline";
  ALTER TABLE "home_page" DROP COLUMN "faq_style_weight";
  ALTER TABLE "home_page" DROP COLUMN "faq_style_align";
  ALTER TABLE "home_page" DROP COLUMN "faq_style_italic";
  ALTER TABLE "home_page" DROP COLUMN "faq_style_underline";
  ALTER TABLE "home_page" DROP COLUMN "closer_style_weight";
  ALTER TABLE "home_page" DROP COLUMN "closer_style_align";
  ALTER TABLE "home_page" DROP COLUMN "closer_style_italic";
  ALTER TABLE "home_page" DROP COLUMN "closer_style_underline";
  DROP TYPE "public"."enum_home_page_hero_style_weight";
  DROP TYPE "public"."enum_home_page_hero_style_align";
  DROP TYPE "public"."enum_home_page_ticker_style_weight";
  DROP TYPE "public"."enum_home_page_ticker_style_align";
  DROP TYPE "public"."enum_home_page_offer_style_weight";
  DROP TYPE "public"."enum_home_page_offer_style_align";
  DROP TYPE "public"."enum_home_page_offer_feature_title_style_weight";
  DROP TYPE "public"."enum_home_page_offer_feature_title_style_align";
  DROP TYPE "public"."enum_home_page_faq_style_weight";
  DROP TYPE "public"."enum_home_page_faq_style_align";
  DROP TYPE "public"."enum_home_page_closer_style_weight";
  DROP TYPE "public"."enum_home_page_closer_style_align";
  DROP TYPE "public"."enum_schools_page_schools_points_icon";
  DROP TYPE "public"."enum_schools_page_schools_points_colour";
  DROP TYPE "public"."enum_schools_page_organisations_points_icon";
  DROP TYPE "public"."enum_schools_page_organisations_points_colour";
  DROP TYPE "public"."enum_schools_page_hero_title_style_font";
  DROP TYPE "public"."enum_schools_page_hero_title_style_size";
  DROP TYPE "public"."enum_schools_page_hero_title_style_weight";
  DROP TYPE "public"."enum_schools_page_hero_title_style_colour";
  DROP TYPE "public"."enum_schools_page_hero_title_style_align";
  DROP TYPE "public"."enum_schools_page_schools_heading_style_font";
  DROP TYPE "public"."enum_schools_page_schools_heading_style_size";
  DROP TYPE "public"."enum_schools_page_schools_heading_style_weight";
  DROP TYPE "public"."enum_schools_page_schools_heading_style_colour";
  DROP TYPE "public"."enum_schools_page_schools_heading_style_align";
  DROP TYPE "public"."enum_schools_page_organisations_heading_style_font";
  DROP TYPE "public"."enum_schools_page_organisations_heading_style_size";
  DROP TYPE "public"."enum_schools_page_organisations_heading_style_weight";
  DROP TYPE "public"."enum_schools_page_organisations_heading_style_colour";
  DROP TYPE "public"."enum_schools_page_organisations_heading_style_align";
  DROP TYPE "public"."enum_schools_page_closer_heading_style_font";
  DROP TYPE "public"."enum_schools_page_closer_heading_style_size";
  DROP TYPE "public"."enum_schools_page_closer_heading_style_weight";
  DROP TYPE "public"."enum_schools_page_closer_heading_style_colour";
  DROP TYPE "public"."enum_schools_page_closer_heading_style_align";`)
}
