import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "sdg_goals_questions_answers" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL,
  	"correct" boolean
  );
  
  CREATE TABLE "sdg_goals_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"why" varchar
  );
  
  -- allow-destructive: only relaxes NOT NULL on the old (now hidden) quiz tables so they can stay; no data is changed or removed
  ALTER TABLE "sdg_goals_quizzes_questions_answers" ALTER COLUMN "text" DROP NOT NULL;
  ALTER TABLE "sdg_goals_quizzes_questions" ALTER COLUMN "question" DROP NOT NULL;
  ALTER TABLE "sdg_goals_quizzes" ALTER COLUMN "title" DROP NOT NULL;
  ALTER TABLE "sdg_goals" ADD COLUMN "paste_questions" varchar;
  ALTER TABLE "sdg_goals_questions_answers" ADD CONSTRAINT "sdg_goals_questions_answers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sdg_goals_questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "sdg_goals_questions" ADD CONSTRAINT "sdg_goals_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."sdg_goals"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "sdg_goals_questions_answers_order_idx" ON "sdg_goals_questions_answers" USING btree ("_order");
  CREATE INDEX "sdg_goals_questions_answers_parent_id_idx" ON "sdg_goals_questions_answers" USING btree ("_parent_id");
  CREATE INDEX "sdg_goals_questions_order_idx" ON "sdg_goals_questions" USING btree ("_order");
  CREATE INDEX "sdg_goals_questions_parent_id_idx" ON "sdg_goals_questions" USING btree ("_parent_id");
  -- A topic's quiz is now its list of questions. Copy the questions of the
  -- first version's quizzes (quiz by quiz, in order); the old rows are kept.
  INSERT INTO "sdg_goals_questions" ("_order", "_parent_id", "id", "question", "why")
    SELECT row_number() OVER (PARTITION BY qz."_parent_id" ORDER BY qz."_order", qq."_order")::integer,
           qz."_parent_id", qq."id", qq."question", qq."why"
    FROM "sdg_goals_quizzes_questions" qq
    JOIN "sdg_goals_quizzes" qz ON qz."id" = qq."_parent_id"
    WHERE qq."question" IS NOT NULL
    ON CONFLICT ("id") DO NOTHING;
  INSERT INTO "sdg_goals_questions_answers" ("_order", "_parent_id", "id", "text", "correct")
    SELECT a."_order", a."_parent_id", a."id", a."text", a."correct"
    FROM "sdg_goals_quizzes_questions_answers" a
    WHERE a."text" IS NOT NULL AND a."_parent_id" IN (SELECT "id" FROM "sdg_goals_questions")
    ON CONFLICT ("id") DO NOTHING;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "sdg_goals_questions_answers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "sdg_goals_questions" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "sdg_goals_questions_answers" CASCADE;
  DROP TABLE "sdg_goals_questions" CASCADE;
  ALTER TABLE "sdg_goals_quizzes_questions_answers" ALTER COLUMN "text" SET NOT NULL;
  ALTER TABLE "sdg_goals_quizzes_questions" ALTER COLUMN "question" SET NOT NULL;
  ALTER TABLE "sdg_goals_quizzes" ALTER COLUMN "title" SET NOT NULL;
  ALTER TABLE "sdg_goals" DROP COLUMN "paste_questions";`)
}
