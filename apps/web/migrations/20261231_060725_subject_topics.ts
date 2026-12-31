import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_sdg_goals_colour" AS ENUM('blue', 'navy', 'sky', 'teal', 'green', 'lime', 'yellow', 'orange', 'red', 'pink', 'purple', 'clay');
  CREATE TYPE "public"."enum_sdg_goals_icon" AS ENUM('book', 'calculator', 'flask', 'palette', 'laptop', 'leaf', 'people', 'star', 'puzzle', 'globe', 'heart', 'drop', 'sun', 'tree', 'fish', 'home', 'city', 'gear', 'growth', 'recycle', 'scale', 'equal', 'arrows', 'wheat', 'link');
  DROP INDEX "sdg_goals_number_idx";
  DROP INDEX "sdg_goals_slug_idx";
  ALTER TABLE "categories" ADD COLUMN "series_use_sdg_colours" boolean;
  ALTER TABLE "categories" ADD COLUMN "series_topic_word" varchar;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_use_sdg_colours" boolean;
  ALTER TABLE "_categories_v" ADD COLUMN "version_series_topic_word" varchar;
  ALTER TABLE "sdg_goals" ADD COLUMN "subject_id" integer;
  ALTER TABLE "sdg_goals" ADD COLUMN "colour" "enum_sdg_goals_colour" DEFAULT 'blue';
  ALTER TABLE "sdg_goals" ADD COLUMN "icon" "enum_sdg_goals_icon" DEFAULT 'book';
  ALTER TABLE "sdg_goals" ADD CONSTRAINT "sdg_goals_subject_id_categories_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "sdg_goals_subject_idx" ON "sdg_goals" USING btree ("subject_id");
  CREATE INDEX "sdg_goals_slug_idx" ON "sdg_goals" USING btree ("slug");
  -- The 17 goals become the SDG Series subject's topics, with the UN colours.
  -- subject_id stays nullable in the database so this works where that
  -- subject doesn't exist; /admin still requires a subject on every topic.
  UPDATE "sdg_goals" SET "subject_id" = (SELECT "id" FROM "categories" WHERE ("name" ILIKE '%sustainable development goal%' OR "slug" = 'TerraLearn-animated-stories') ORDER BY "id" LIMIT 1) WHERE "subject_id" IS NULL;
  UPDATE "categories" SET "series_use_sdg_colours" = true WHERE ("name" ILIKE '%sustainable development goal%' OR "slug" = 'TerraLearn-animated-stories');
  UPDATE "_categories_v" SET "version_series_use_sdg_colours" = true
    WHERE "latest" = true AND "parent_id" IN (SELECT "id" FROM "categories" WHERE ("name" ILIKE '%sustainable development goal%' OR "slug" = 'TerraLearn-animated-stories'));`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "sdg_goals" DROP CONSTRAINT "sdg_goals_subject_id_categories_id_fk";
  
  DROP INDEX "sdg_goals_subject_idx";
  DROP INDEX "sdg_goals_slug_idx";
  CREATE UNIQUE INDEX "sdg_goals_number_idx" ON "sdg_goals" USING btree ("number");
  CREATE UNIQUE INDEX "sdg_goals_slug_idx" ON "sdg_goals" USING btree ("slug");
  ALTER TABLE "categories" DROP COLUMN "series_use_sdg_colours";
  ALTER TABLE "categories" DROP COLUMN "series_topic_word";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_use_sdg_colours";
  ALTER TABLE "_categories_v" DROP COLUMN "version_series_topic_word";
  ALTER TABLE "sdg_goals" DROP COLUMN "subject_id";
  ALTER TABLE "sdg_goals" DROP COLUMN "colour";
  ALTER TABLE "sdg_goals" DROP COLUMN "icon";
  DROP TYPE "public"."enum_sdg_goals_colour";
  DROP TYPE "public"."enum_sdg_goals_icon";`)
}
