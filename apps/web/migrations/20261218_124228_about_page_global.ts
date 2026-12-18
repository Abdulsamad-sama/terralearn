import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_roles_permissions_resource" ADD VALUE 'aboutPage' BEFORE 'announcements';
  CREATE TABLE "about_page_why_paragraphs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "about_page_approach_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"text" varchar NOT NULL,
  	"link_words" varchar,
  	"link_url" varchar
  );
  
  CREATE TABLE "about_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_eyebrow" varchar DEFAULT 'About Us',
  	"hero_title" varchar DEFAULT 'Rethinking how children learn.' NOT NULL,
  	"hero_quote" varchar DEFAULT 'Education should equip children with the knowledge, skills and confidence to understand the world around them and actively participate in shaping it.',
  	"hero_intro" varchar DEFAULT 'TerraLearn is an educational media and interactive learning platform designed to bridge the gap between classroom learning and real-world application for children aged 5 to 17. We use original African animated stories, curriculum-linked content, and interactive learning experiences to bring Science, Technology, Engineering, Arts, and Mathematics (STEAM) closer to children''s everyday lives.' NOT NULL,
  	"hero_intro_bold" varchar DEFAULT 'Science, Technology, Engineering, Arts, and Mathematics (STEAM)',
  	"why_heading" varchar DEFAULT 'Why we exist' NOT NULL,
  	"why_highlight" varchar DEFAULT 'Gold.',
  	"approach_heading" varchar DEFAULT 'The science behind our approach' NOT NULL,
  	"approach_intro" varchar DEFAULT 'At TerraLearn, our approach is informed by research on how children acquire, understand and apply knowledge.',
  	"picture_show" boolean DEFAULT true,
  	"picture_image_id" integer,
  	"mission_heading" varchar DEFAULT 'Our mission' NOT NULL,
  	"mission_text" varchar DEFAULT 'To strengthen education through culturally relevant storytelling and interactive learning experiences that connect classroom knowledge to real-world application.' NOT NULL,
  	"vision_heading" varchar DEFAULT 'Our vision' NOT NULL,
  	"vision_text" varchar DEFAULT 'A world where every child has the opportunity to develop the curiosity, creativity, critical thinking and practical skills needed to shape their future.' NOT NULL,
  	"closer_heading" varchar DEFAULT 'Supporting learning beyond the classroom' NOT NULL,
  	"closer_text" varchar DEFAULT 'We believe meaningful education is a shared responsibility. Our platform is designed to complement classroom instruction and support parents, educators, schools and institutional partners in creating enriching learning experiences for children.',
  	"closer_primary_label" varchar DEFAULT 'Book a Demo' NOT NULL,
  	"closer_primary_url" varchar DEFAULT '/contact' NOT NULL,
  	"closer_secondary_label" varchar DEFAULT 'Explore TerraLearn',
  	"closer_secondary_url" varchar DEFAULT '/explore',
  	"seo_meta_title" varchar DEFAULT 'About Us',
  	"seo_meta_description" varchar DEFAULT 'TerraLearn uses African animated stories and interactive learning to connect classroom STEAM knowledge to real-world application.',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "about_page_why_paragraphs" ADD CONSTRAINT "about_page_why_paragraphs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_page_approach_points" ADD CONSTRAINT "about_page_approach_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_page" ADD CONSTRAINT "about_page_picture_image_id_media_id_fk" FOREIGN KEY ("picture_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "about_page_why_paragraphs_order_idx" ON "about_page_why_paragraphs" USING btree ("_order");
  CREATE INDEX "about_page_why_paragraphs_parent_id_idx" ON "about_page_why_paragraphs" USING btree ("_parent_id");
  CREATE INDEX "about_page_approach_points_order_idx" ON "about_page_approach_points" USING btree ("_order");
  CREATE INDEX "about_page_approach_points_parent_id_idx" ON "about_page_approach_points" USING btree ("_parent_id");
  CREATE INDEX "about_page_picture_picture_image_idx" ON "about_page" USING btree ("picture_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "about_page_why_paragraphs" CASCADE;
  DROP TABLE "about_page_approach_points" CASCADE;
  DROP TABLE "about_page" CASCADE;
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE text;
  DROP TYPE "public"."enum_roles_permissions_resource";
  CREATE TYPE "public"."enum_roles_permissions_resource" AS ENUM('announcements', 'campaigns', 'categories', 'courses', 'events', 'faq', 'footer', 'home', 'inquiries', 'logos', 'media', 'navigation', 'pages', 'siteSettings', 'subscribers', 'testimonials', 'videos', 'waitlist');
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE "public"."enum_roles_permissions_resource" USING "resource"::"public"."enum_roles_permissions_resource";`)
}
