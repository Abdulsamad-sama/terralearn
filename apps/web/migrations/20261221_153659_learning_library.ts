import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Learning Library (Dec 2026).
 *
 * Schema (add-only): Classes on Categories and Videos; Icon, Icon colour and
 * "Show in the Learning Library" on Categories; the Learning Library page
 * screen; and its permission name.
 *
 * Content, added once and never overwritten:
 * - the eight subjects that are "Coming soon" (by slug; one that already
 *   exists is left as it is);
 * - the existing "TerraLearn Animated Stories" category becomes the SDG
 *   Stories subject for every class, renamed only if its name was never
 *   changed (its address stays the same, so links keep working);
 * - the "test" category is kept off the Learning Library page (it still
 *   exists; tick "Show in the Learning Library" to bring it back).
 */
// Written out here, not imported, so this migration never changes when the
// site's code does.
const ALL_CLASS_LEVELS: ('P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'JSS1' | 'JSS2' | 'JSS3')[] = ['P1', 'P2', 'P3', 'P4', 'P5', 'JSS1', 'JSS2', 'JSS3']
const STARTING_SUBJECTS = [
  { slug: 'mathematics', name: 'Mathematics', description: 'Numbers, shapes and everyday problem solving.', icon: 'calculator', colour: 'blue' },
  { slug: 'basic-science-and-technology', name: 'Basic Science and Technology', description: 'How the living world, materials and machines work.', icon: 'flask', colour: 'green' },
  { slug: 'english-language', name: 'English Language', description: 'Reading, speaking and telling stories well.', icon: 'book', colour: 'orange' },
  { slug: 'social-studies', name: 'Social Studies', description: 'Family, community, culture and getting along together.', icon: 'people', colour: 'rust' },
  { slug: 'civic-education', name: 'Civic Education', description: 'Rights, duties and how our country is run.', icon: 'landmark', colour: 'navy' },
  { slug: 'digital-literacy', name: 'Digital Literacy', description: 'Using computers and the internet safely and well.', icon: 'laptop', colour: 'teal' },
  { slug: 'cultural-and-creative-arts', name: 'Cultural and Creative Arts', description: 'Music, drawing, crafts and Nigerian culture.', icon: 'palette', colour: 'pink' },
  {
    slug: 'beyond-the-classroom',
    name: 'Beyond the Classroom',
    description: 'Money, government and policy, health, online safety and more: things school doesn’t cover.',
    icon: 'compass',
    colour: 'clay',
  },
] as const

const SDG_SLUG = 'TerraLearn-animated-stories'
const SDG_OLD_NAME = 'TerraLearn Animated Stories'
const SDG_DESCRIPTION =
  'Animated stories about the Sustainable Development Goals: clean water, waste, nature and caring for our world.'

type Db = MigrateUpArgs['db']

/** Classes for a subject and for its latest saved version. */
async function setClasses(db: Db, categoryId: number): Promise<void> {
  await db.execute(sql`DELETE FROM "categories_classes" WHERE "parent_id" = ${categoryId}`)
  for (const [index, level] of ALL_CLASS_LEVELS.entries()) {
    await db.execute(sql`INSERT INTO "categories_classes" ("order", "parent_id", "value") VALUES (${index + 1}, ${categoryId}, ${level}::"enum_categories_classes")`)
  }
  const latest = await db.execute(sql`SELECT "id" FROM "_categories_v" WHERE "parent_id" = ${categoryId} AND "latest" = true`)
  for (const row of latest.rows) {
    const versionId = Number(row.id)
    await db.execute(sql`DELETE FROM "_categories_v_version_classes" WHERE "parent_id" = ${versionId}`)
    for (const [index, level] of ALL_CLASS_LEVELS.entries()) {
      await db.execute(sql`INSERT INTO "_categories_v_version_classes" ("order", "parent_id", "value") VALUES (${index + 1}, ${versionId}, ${level}::"enum__categories_v_version_classes")`)
    }
  }
}

/**
 * Written in SQL, as the other content backfills are: the site's own
 * save rules (who may publish) need a signed-in person, and a migration
 * has none.
 */
async function addLibraryContent(db: Db): Promise<void> {
  for (const [index, subject] of STARTING_SUBJECTS.entries()) {
    const sortOrder = (index + 1) * 10
    const created = await db.execute(sql`
      INSERT INTO "categories" ("name", "slug", "description", "sort_order", "_status", "icon", "colour", "show_in_library")
      SELECT ${subject.name}, ${subject.slug}, ${subject.description}, ${sortOrder}, 'published',
        ${subject.icon}::"enum_categories_icon", ${subject.colour}::"enum_categories_colour", true
      WHERE NOT EXISTS (SELECT 1 FROM "categories" WHERE "slug" = ${subject.slug})
      RETURNING "id"`)
    const row = created.rows[0]
    if (!row) continue
    const categoryId = Number(row.id)
    await db.execute(sql`
      INSERT INTO "_categories_v" ("parent_id", "version_name", "version_slug", "version_description", "version_sort_order",
        "version__status", "version_icon", "version_colour", "version_show_in_library", "version_updated_at", "version_created_at", "latest")
      VALUES (${categoryId}, ${subject.name}, ${subject.slug}, ${subject.description}, ${sortOrder}, 'published',
        ${subject.icon}::"enum__categories_v_version_icon", ${subject.colour}::"enum__categories_v_version_colour", true, now(), now(), true)`)
    await setClasses(db, categoryId)
  }

  const sdg = await db.execute(sql`SELECT "id", "name", "description" FROM "categories" WHERE "slug" = ${SDG_SLUG} AND "_status" = 'published'`)
  const sdgRow = sdg.rows[0]
  if (sdgRow) {
    const sdgId = Number(sdgRow.id)
    const name = sdgRow.name === SDG_OLD_NAME ? 'SDG Stories' : String(sdgRow.name)
    const description = typeof sdgRow.description === 'string' && sdgRow.description.trim() ? sdgRow.description : SDG_DESCRIPTION
    await db.execute(sql`
      UPDATE "categories" SET "name" = ${name}, "description" = ${description}, "icon" = 'globe', "colour" = 'blue',
        "show_in_library" = true, "sort_order" = 0
      WHERE "id" = ${sdgId}`)
    await db.execute(sql`
      UPDATE "_categories_v" SET "version_name" = ${name}, "version_description" = ${description}, "version_icon" = 'globe',
        "version_colour" = 'blue', "version_show_in_library" = true, "version_sort_order" = 0
      WHERE "parent_id" = ${sdgId} AND "latest" = true`)
    await setClasses(db, sdgId)
  }

  await db.execute(sql`UPDATE "categories" SET "show_in_library" = false WHERE "slug" = 'test' AND lower(trim("name")) = 'test'`)
  await db.execute(sql`
    UPDATE "_categories_v" SET "version_show_in_library" = false
    WHERE "latest" = true AND "parent_id" IN (SELECT "id" FROM "categories" WHERE "slug" = 'test' AND lower(trim("name")) = 'test')`)
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_videos_classes" AS ENUM('P1', 'P2', 'P3', 'P4', 'P5', 'JSS1', 'JSS2', 'JSS3');
  CREATE TYPE "public"."enum__videos_v_version_classes" AS ENUM('P1', 'P2', 'P3', 'P4', 'P5', 'JSS1', 'JSS2', 'JSS3');
  CREATE TYPE "public"."enum_categories_classes" AS ENUM('P1', 'P2', 'P3', 'P4', 'P5', 'JSS1', 'JSS2', 'JSS3');
  CREATE TYPE "public"."enum_categories_icon" AS ENUM('globe', 'calculator', 'flask', 'book', 'people', 'landmark', 'laptop', 'palette', 'compass', 'leaf', 'heart', 'coins');
  CREATE TYPE "public"."enum_categories_colour" AS ENUM('blue', 'green', 'orange', 'rust', 'navy', 'teal', 'pink', 'clay');
  CREATE TYPE "public"."enum__categories_v_version_classes" AS ENUM('P1', 'P2', 'P3', 'P4', 'P5', 'JSS1', 'JSS2', 'JSS3');
  CREATE TYPE "public"."enum__categories_v_version_icon" AS ENUM('globe', 'calculator', 'flask', 'book', 'people', 'landmark', 'laptop', 'palette', 'compass', 'leaf', 'heart', 'coins');
  CREATE TYPE "public"."enum__categories_v_version_colour" AS ENUM('blue', 'green', 'orange', 'rust', 'navy', 'teal', 'pink', 'clay');
  CREATE TYPE "public"."enum_library_page_hero_title_style_font" AS ENUM('design', 'cabinet', 'sora', 'nunito', 'bricolage', 'fredoka', 'baloo', 'quicksand', 'poppins', 'montserrat', 'inter', 'spaceGrotesk', 'geist', 'gelasio', 'playfair', 'lora', 'dmSerif', 'caveat', 'patrickHand');
  CREATE TYPE "public"."enum_library_page_hero_title_style_size" AS ENUM('design', 'xs', 's', 'm', 'l', 'xl', 'xxl');
  CREATE TYPE "public"."enum_library_page_hero_title_style_weight" AS ENUM('design', 'regular', 'medium', 'semibold', 'bold', 'extrabold', 'black');
  CREATE TYPE "public"."enum_library_page_hero_title_style_colour" AS ENUM('design', 'ink', 'grey', 'blue', 'navy', 'sea', 'forest', 'clay', 'rust', 'orange');
  CREATE TYPE "public"."enum_library_page_hero_title_style_align" AS ENUM('design', 'left', 'center', 'right');
  ALTER TYPE "public"."enum_roles_permissions_resource" ADD VALUE 'libraryPage' BEFORE 'logos';
  CREATE TABLE "videos_classes" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_videos_classes",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_videos_v_version_classes" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__videos_v_version_classes",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "categories_classes" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_categories_classes",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_categories_v_version_classes" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__categories_v_version_classes",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "library_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_title" jsonb NOT NULL,
  	"hero_title_style_font" "enum_library_page_hero_title_style_font" DEFAULT 'design',
  	"hero_title_style_size" "enum_library_page_hero_title_style_size" DEFAULT 'design',
  	"hero_title_style_weight" "enum_library_page_hero_title_style_weight" DEFAULT 'design',
  	"hero_title_style_colour" "enum_library_page_hero_title_style_colour" DEFAULT 'design',
  	"hero_title_style_align" "enum_library_page_hero_title_style_align" DEFAULT 'design',
  	"hero_title_style_italic" boolean DEFAULT false,
  	"hero_title_style_underline" boolean DEFAULT false,
  	"hero_intro" jsonb,
  	"hero_search_placeholder" varchar,
  	"filters_heading" varchar,
  	"filters_clear_label" varchar,
  	"filters_subject_label" varchar,
  	"filters_all_subjects_label" varchar,
  	"filters_class_label" varchar,
  	"filters_soon_tag" varchar,
  	"results_all_heading" varchar,
  	"results_episodes_word" varchar,
  	"results_watch_link" varchar,
  	"results_coming_soon" varchar,
  	"results_no_match" varchar,
  	"subject_page_back_label" varchar,
  	"subject_page_episodes_heading" varchar,
  	"subject_page_search_placeholder" varchar,
  	"subject_page_no_match" varchar,
  	"subject_page_empty_text" varchar,
  	"seo_meta_title" varchar DEFAULT 'Learning Library',
  	"seo_meta_description" varchar DEFAULT 'Short animated stories for Primary 1 to JSS 3: SDG Stories now, with more subjects coming soon.',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "categories" ADD COLUMN "icon" "enum_categories_icon" DEFAULT 'globe';
  ALTER TABLE "categories" ADD COLUMN "colour" "enum_categories_colour" DEFAULT 'blue';
  ALTER TABLE "categories" ADD COLUMN "show_in_library" boolean DEFAULT true;
  ALTER TABLE "_categories_v" ADD COLUMN "version_icon" "enum__categories_v_version_icon" DEFAULT 'globe';
  ALTER TABLE "_categories_v" ADD COLUMN "version_colour" "enum__categories_v_version_colour" DEFAULT 'blue';
  ALTER TABLE "_categories_v" ADD COLUMN "version_show_in_library" boolean DEFAULT true;
  ALTER TABLE "videos_classes" ADD CONSTRAINT "videos_classes_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."videos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_videos_v_version_classes" ADD CONSTRAINT "_videos_v_version_classes_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_videos_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "categories_classes" ADD CONSTRAINT "categories_classes_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_categories_v_version_classes" ADD CONSTRAINT "_categories_v_version_classes_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_categories_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "videos_classes_order_idx" ON "videos_classes" USING btree ("order");
  CREATE INDEX "videos_classes_parent_idx" ON "videos_classes" USING btree ("parent_id");
  CREATE INDEX "_videos_v_version_classes_order_idx" ON "_videos_v_version_classes" USING btree ("order");
  CREATE INDEX "_videos_v_version_classes_parent_idx" ON "_videos_v_version_classes" USING btree ("parent_id");
  CREATE INDEX "categories_classes_order_idx" ON "categories_classes" USING btree ("order");
  CREATE INDEX "categories_classes_parent_idx" ON "categories_classes" USING btree ("parent_id");
  CREATE INDEX "_categories_v_version_classes_order_idx" ON "_categories_v_version_classes" USING btree ("order");
  CREATE INDEX "_categories_v_version_classes_parent_idx" ON "_categories_v_version_classes" USING btree ("parent_id");`)

  await addLibraryContent(db)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // The subjects added above are content: they stay (delete them in
  // /admin → Categories if needed).
  await db.execute(sql`
   DROP TABLE "videos_classes" CASCADE;
  DROP TABLE "_videos_v_version_classes" CASCADE;
  DROP TABLE "categories_classes" CASCADE;
  DROP TABLE "_categories_v_version_classes" CASCADE;
  DROP TABLE "library_page" CASCADE;
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE text;
  DROP TYPE "public"."enum_roles_permissions_resource";
  CREATE TYPE "public"."enum_roles_permissions_resource" AS ENUM('aboutPage', 'announcements', 'campaigns', 'categories', 'courses', 'events', 'faq', 'faqsPage', 'footer', 'homePage', 'home', 'inquiries', 'logos', 'media', 'navigation', 'pages', 'pricingPage', 'schoolsPage', 'siteSettings', 'subscribers', 'testimonials', 'videos', 'waitlist');
  ALTER TABLE "roles_permissions" ALTER COLUMN "resource" SET DATA TYPE "public"."enum_roles_permissions_resource" USING "resource"::"public"."enum_roles_permissions_resource";
  ALTER TABLE "categories" DROP COLUMN "icon";
  ALTER TABLE "categories" DROP COLUMN "colour";
  ALTER TABLE "categories" DROP COLUMN "show_in_library";
  ALTER TABLE "_categories_v" DROP COLUMN "version_icon";
  ALTER TABLE "_categories_v" DROP COLUMN "version_colour";
  ALTER TABLE "_categories_v" DROP COLUMN "version_show_in_library";
  DROP TYPE "public"."enum_videos_classes";
  DROP TYPE "public"."enum__videos_v_version_classes";
  DROP TYPE "public"."enum_categories_classes";
  DROP TYPE "public"."enum_categories_icon";
  DROP TYPE "public"."enum_categories_colour";
  DROP TYPE "public"."enum__categories_v_version_classes";
  DROP TYPE "public"."enum__categories_v_version_icon";
  DROP TYPE "public"."enum__categories_v_version_colour";
  DROP TYPE "public"."enum_library_page_hero_title_style_font";
  DROP TYPE "public"."enum_library_page_hero_title_style_size";
  DROP TYPE "public"."enum_library_page_hero_title_style_weight";
  DROP TYPE "public"."enum_library_page_hero_title_style_colour";
  DROP TYPE "public"."enum_library_page_hero_title_style_align";`)
}
