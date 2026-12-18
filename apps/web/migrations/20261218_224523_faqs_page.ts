import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_faqs_page_hero_title_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito', 'bricolage', 'fredoka', 'baloo', 'quicksand', 'poppins', 'montserrat', 'inter', 'spaceGrotesk', 'geist', 'gelasio', 'playfair', 'lora', 'dmSerif', 'caveat', 'patrickHand');
  CREATE TYPE "public"."enum_faqs_page_hero_title_style_size" AS ENUM('design', 'xs', 's', 'm', 'l', 'xl', 'xxl');
  CREATE TYPE "public"."enum_faqs_page_hero_title_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_faqs_page_hero_title_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  CREATE TYPE "public"."enum_faqs_page_hero_title_style_align" AS ENUM('design', 'left', 'center', 'right');
  CREATE TYPE "public"."enum_faqs_page_general_title_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito', 'bricolage', 'fredoka', 'baloo', 'quicksand', 'poppins', 'montserrat', 'inter', 'spaceGrotesk', 'geist', 'gelasio', 'playfair', 'lora', 'dmSerif', 'caveat', 'patrickHand');
  CREATE TYPE "public"."enum_faqs_page_general_title_style_size" AS ENUM('design', 'xs', 's', 'm', 'l', 'xl', 'xxl');
  CREATE TYPE "public"."enum_faqs_page_general_title_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_faqs_page_general_title_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  CREATE TYPE "public"."enum_faqs_page_general_title_style_align" AS ENUM('design', 'left', 'center', 'right');
  CREATE TYPE "public"."enum_faqs_page_parents_title_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito', 'bricolage', 'fredoka', 'baloo', 'quicksand', 'poppins', 'montserrat', 'inter', 'spaceGrotesk', 'geist', 'gelasio', 'playfair', 'lora', 'dmSerif', 'caveat', 'patrickHand');
  CREATE TYPE "public"."enum_faqs_page_parents_title_style_size" AS ENUM('design', 'xs', 's', 'm', 'l', 'xl', 'xxl');
  CREATE TYPE "public"."enum_faqs_page_parents_title_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_faqs_page_parents_title_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  CREATE TYPE "public"."enum_faqs_page_parents_title_style_align" AS ENUM('design', 'left', 'center', 'right');
  CREATE TYPE "public"."enum_faqs_page_schools_title_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito', 'bricolage', 'fredoka', 'baloo', 'quicksand', 'poppins', 'montserrat', 'inter', 'spaceGrotesk', 'geist', 'gelasio', 'playfair', 'lora', 'dmSerif', 'caveat', 'patrickHand');
  CREATE TYPE "public"."enum_faqs_page_schools_title_style_size" AS ENUM('design', 'xs', 's', 'm', 'l', 'xl', 'xxl');
  CREATE TYPE "public"."enum_faqs_page_schools_title_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_faqs_page_schools_title_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  CREATE TYPE "public"."enum_faqs_page_schools_title_style_align" AS ENUM('design', 'left', 'center', 'right');
  CREATE TYPE "public"."enum_faqs_page_getting_started_title_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito', 'bricolage', 'fredoka', 'baloo', 'quicksand', 'poppins', 'montserrat', 'inter', 'spaceGrotesk', 'geist', 'gelasio', 'playfair', 'lora', 'dmSerif', 'caveat', 'patrickHand');
  CREATE TYPE "public"."enum_faqs_page_getting_started_title_style_size" AS ENUM('design', 'xs', 's', 'm', 'l', 'xl', 'xxl');
  CREATE TYPE "public"."enum_faqs_page_getting_started_title_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_faqs_page_getting_started_title_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  CREATE TYPE "public"."enum_faqs_page_getting_started_title_style_align" AS ENUM('design', 'left', 'center', 'right');
  CREATE TYPE "public"."enum_faqs_page_closer_heading_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito', 'bricolage', 'fredoka', 'baloo', 'quicksand', 'poppins', 'montserrat', 'inter', 'spaceGrotesk', 'geist', 'gelasio', 'playfair', 'lora', 'dmSerif', 'caveat', 'patrickHand');
  CREATE TYPE "public"."enum_faqs_page_closer_heading_style_size" AS ENUM('design', 'xs', 's', 'm', 'l', 'xl', 'xxl');
  CREATE TYPE "public"."enum_faqs_page_closer_heading_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_faqs_page_closer_heading_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  CREATE TYPE "public"."enum_faqs_page_closer_heading_style_align" AS ENUM('design', 'left', 'center', 'right');
  ALTER TYPE "public"."enum_roles_permissions_resource" ADD VALUE 'faqsPage' BEFORE 'footer';
  CREATE TABLE "faqs_page_general_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" jsonb NOT NULL
  );
  
  CREATE TABLE "faqs_page_parents_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" jsonb NOT NULL
  );
  
  CREATE TABLE "faqs_page_schools_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" jsonb NOT NULL
  );
  
  CREATE TABLE "faqs_page_getting_started_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" jsonb NOT NULL
  );
  
  CREATE TABLE "faqs_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_title" jsonb NOT NULL,
  	"hero_title_style_font" "enum_faqs_page_hero_title_style_font" DEFAULT 'design',
  	"hero_title_style_size" "enum_faqs_page_hero_title_style_size" DEFAULT 'design',
  	"hero_title_style_weight" "enum_faqs_page_hero_title_style_weight" DEFAULT 'design',
  	"hero_title_style_colour" "enum_faqs_page_hero_title_style_colour" DEFAULT 'design',
  	"hero_title_style_align" "enum_faqs_page_hero_title_style_align" DEFAULT 'design',
  	"hero_title_style_italic" boolean DEFAULT false,
  	"hero_title_style_underline" boolean DEFAULT false,
  	"hero_intro" jsonb,
  	"general_show" boolean DEFAULT true,
  	"general_title" varchar DEFAULT 'General',
  	"general_title_style_font" "enum_faqs_page_general_title_style_font" DEFAULT 'design',
  	"general_title_style_size" "enum_faqs_page_general_title_style_size" DEFAULT 'design',
  	"general_title_style_weight" "enum_faqs_page_general_title_style_weight" DEFAULT 'design',
  	"general_title_style_colour" "enum_faqs_page_general_title_style_colour" DEFAULT 'design',
  	"general_title_style_align" "enum_faqs_page_general_title_style_align" DEFAULT 'design',
  	"general_title_style_italic" boolean DEFAULT false,
  	"general_title_style_underline" boolean DEFAULT false,
  	"parents_show" boolean DEFAULT true,
  	"parents_title" varchar DEFAULT 'For Parents',
  	"parents_title_style_font" "enum_faqs_page_parents_title_style_font" DEFAULT 'design',
  	"parents_title_style_size" "enum_faqs_page_parents_title_style_size" DEFAULT 'design',
  	"parents_title_style_weight" "enum_faqs_page_parents_title_style_weight" DEFAULT 'design',
  	"parents_title_style_colour" "enum_faqs_page_parents_title_style_colour" DEFAULT 'design',
  	"parents_title_style_align" "enum_faqs_page_parents_title_style_align" DEFAULT 'design',
  	"parents_title_style_italic" boolean DEFAULT false,
  	"parents_title_style_underline" boolean DEFAULT false,
  	"schools_show" boolean DEFAULT true,
  	"schools_title" varchar DEFAULT 'Schools & Organisations',
  	"schools_title_style_font" "enum_faqs_page_schools_title_style_font" DEFAULT 'design',
  	"schools_title_style_size" "enum_faqs_page_schools_title_style_size" DEFAULT 'design',
  	"schools_title_style_weight" "enum_faqs_page_schools_title_style_weight" DEFAULT 'design',
  	"schools_title_style_colour" "enum_faqs_page_schools_title_style_colour" DEFAULT 'design',
  	"schools_title_style_align" "enum_faqs_page_schools_title_style_align" DEFAULT 'design',
  	"schools_title_style_italic" boolean DEFAULT false,
  	"schools_title_style_underline" boolean DEFAULT false,
  	"getting_started_show" boolean DEFAULT true,
  	"getting_started_title" varchar DEFAULT 'Getting Started',
  	"getting_started_title_style_font" "enum_faqs_page_getting_started_title_style_font" DEFAULT 'design',
  	"getting_started_title_style_size" "enum_faqs_page_getting_started_title_style_size" DEFAULT 'design',
  	"getting_started_title_style_weight" "enum_faqs_page_getting_started_title_style_weight" DEFAULT 'design',
  	"getting_started_title_style_colour" "enum_faqs_page_getting_started_title_style_colour" DEFAULT 'design',
  	"getting_started_title_style_align" "enum_faqs_page_getting_started_title_style_align" DEFAULT 'design',
  	"getting_started_title_style_italic" boolean DEFAULT false,
  	"getting_started_title_style_underline" boolean DEFAULT false,
  	"closer_show" boolean DEFAULT true,
  	"closer_heading" jsonb NOT NULL,
  	"closer_heading_style_font" "enum_faqs_page_closer_heading_style_font" DEFAULT 'design',
  	"closer_heading_style_size" "enum_faqs_page_closer_heading_style_size" DEFAULT 'design',
  	"closer_heading_style_weight" "enum_faqs_page_closer_heading_style_weight" DEFAULT 'design',
  	"closer_heading_style_colour" "enum_faqs_page_closer_heading_style_colour" DEFAULT 'design',
  	"closer_heading_style_align" "enum_faqs_page_closer_heading_style_align" DEFAULT 'design',
  	"closer_heading_style_italic" boolean DEFAULT false,
  	"closer_heading_style_underline" boolean DEFAULT false,
  	"closer_text" jsonb,
  	"closer_button_label" varchar DEFAULT 'Contact Us' NOT NULL,
  	"closer_button_url" varchar DEFAULT '/contact' NOT NULL,
  	"seo_meta_title" varchar DEFAULT 'FAQs',
  	"seo_meta_description" varchar DEFAULT 'Answers about TerraLearn: ages and subjects, learning at home, using TerraLearn in schools and organisations, devices, pricing and getting started.',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "faqs_page_general_questions" ADD CONSTRAINT "faqs_page_general_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."faqs_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "faqs_page_parents_questions" ADD CONSTRAINT "faqs_page_parents_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."faqs_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "faqs_page_schools_questions" ADD CONSTRAINT "faqs_page_schools_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."faqs_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "faqs_page_getting_started_questions" ADD CONSTRAINT "faqs_page_getting_started_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."faqs_page"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "faqs_page_general_questions_order_idx" ON "faqs_page_general_questions" USING btree ("_order");
  CREATE INDEX "faqs_page_general_questions_parent_id_idx" ON "faqs_page_general_questions" USING btree ("_parent_id");
  CREATE INDEX "faqs_page_parents_questions_order_idx" ON "faqs_page_parents_questions" USING btree ("_order");
  CREATE INDEX "faqs_page_parents_questions_parent_id_idx" ON "faqs_page_parents_questions" USING btree ("_parent_id");
  CREATE INDEX "faqs_page_schools_questions_order_idx" ON "faqs_page_schools_questions" USING btree ("_order");
  CREATE INDEX "faqs_page_schools_questions_parent_id_idx" ON "faqs_page_schools_questions" USING btree ("_parent_id");
  CREATE INDEX "faqs_page_getting_started_questions_order_idx" ON "faqs_page_getting_started_questions" USING btree ("_order");
  CREATE INDEX "faqs_page_getting_started_questions_parent_id_idx" ON "faqs_page_getting_started_questions" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "faqs_page_general_questions" CASCADE;
  DROP TABLE "faqs_page_parents_questions" CASCADE;
  DROP TABLE "faqs_page_schools_questions" CASCADE;
  DROP TABLE "faqs_page_getting_started_questions" CASCADE;
  DROP TABLE "faqs_page" CASCADE;
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE text;
  DROP TYPE "public"."enum_roles_permissions_resource";
  CREATE TYPE "public"."enum_roles_permissions_resource" AS ENUM('aboutPage', 'announcements', 'campaigns', 'categories', 'courses', 'events', 'faq', 'footer', 'homePage', 'home', 'inquiries', 'logos', 'media', 'navigation', 'pages', 'schoolsPage', 'siteSettings', 'subscribers', 'testimonials', 'videos', 'waitlist');
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE "public"."enum_roles_permissions_resource" USING "resource"::"public"."enum_roles_permissions_resource";
  DROP TYPE "public"."enum_faqs_page_hero_title_style_font";
  DROP TYPE "public"."enum_faqs_page_hero_title_style_size";
  DROP TYPE "public"."enum_faqs_page_hero_title_style_weight";
  DROP TYPE "public"."enum_faqs_page_hero_title_style_colour";
  DROP TYPE "public"."enum_faqs_page_hero_title_style_align";
  DROP TYPE "public"."enum_faqs_page_general_title_style_font";
  DROP TYPE "public"."enum_faqs_page_general_title_style_size";
  DROP TYPE "public"."enum_faqs_page_general_title_style_weight";
  DROP TYPE "public"."enum_faqs_page_general_title_style_colour";
  DROP TYPE "public"."enum_faqs_page_general_title_style_align";
  DROP TYPE "public"."enum_faqs_page_parents_title_style_font";
  DROP TYPE "public"."enum_faqs_page_parents_title_style_size";
  DROP TYPE "public"."enum_faqs_page_parents_title_style_weight";
  DROP TYPE "public"."enum_faqs_page_parents_title_style_colour";
  DROP TYPE "public"."enum_faqs_page_parents_title_style_align";
  DROP TYPE "public"."enum_faqs_page_schools_title_style_font";
  DROP TYPE "public"."enum_faqs_page_schools_title_style_size";
  DROP TYPE "public"."enum_faqs_page_schools_title_style_weight";
  DROP TYPE "public"."enum_faqs_page_schools_title_style_colour";
  DROP TYPE "public"."enum_faqs_page_schools_title_style_align";
  DROP TYPE "public"."enum_faqs_page_getting_started_title_style_font";
  DROP TYPE "public"."enum_faqs_page_getting_started_title_style_size";
  DROP TYPE "public"."enum_faqs_page_getting_started_title_style_weight";
  DROP TYPE "public"."enum_faqs_page_getting_started_title_style_colour";
  DROP TYPE "public"."enum_faqs_page_getting_started_title_style_align";
  DROP TYPE "public"."enum_faqs_page_closer_heading_style_font";
  DROP TYPE "public"."enum_faqs_page_closer_heading_style_size";
  DROP TYPE "public"."enum_faqs_page_closer_heading_style_weight";
  DROP TYPE "public"."enum_faqs_page_closer_heading_style_colour";
  DROP TYPE "public"."enum_faqs_page_closer_heading_style_align";`)
}
