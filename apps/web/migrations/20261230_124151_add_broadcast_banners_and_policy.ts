import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_broadcasts_email_type" ADD VALUE 'policy';
  ALTER TABLE "pages" ADD COLUMN "skip_policy_email" boolean DEFAULT false;
  ALTER TABLE "_pages_v" ADD COLUMN "version_skip_policy_email" boolean DEFAULT false;
  ALTER TABLE "broadcasts" ADD COLUMN "top_banner_id" integer;
  ALTER TABLE "broadcasts" ADD COLUMN "top_banner_link" varchar;
  ALTER TABLE "broadcasts" ADD COLUMN "bottom_banner_id" integer;
  ALTER TABLE "broadcasts" ADD COLUMN "bottom_banner_link" varchar;
  ALTER TABLE "broadcasts" ADD CONSTRAINT "broadcasts_top_banner_id_media_id_fk" FOREIGN KEY ("top_banner_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "broadcasts" ADD CONSTRAINT "broadcasts_bottom_banner_id_media_id_fk" FOREIGN KEY ("bottom_banner_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "broadcasts_top_banner_idx" ON "broadcasts" USING btree ("top_banner_id");
  CREATE INDEX "broadcasts_bottom_banner_idx" ON "broadcasts" USING btree ("bottom_banner_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "broadcasts" DROP CONSTRAINT "broadcasts_top_banner_id_media_id_fk";
  
  ALTER TABLE "broadcasts" DROP CONSTRAINT "broadcasts_bottom_banner_id_media_id_fk";
  
  ALTER TABLE "broadcasts" ALTER COLUMN "email_type" SET DATA TYPE text;
  ALTER TABLE "broadcasts" ALTER COLUMN "email_type" SET DEFAULT 'newsletter'::text;
  DROP TYPE "public"."enum_broadcasts_email_type";
  CREATE TYPE "public"."enum_broadcasts_email_type" AS ENUM('newsletter', 'launch', 'pricing', 'announcements');
  ALTER TABLE "broadcasts" ALTER COLUMN "email_type" SET DEFAULT 'newsletter'::"public"."enum_broadcasts_email_type";
  ALTER TABLE "broadcasts" ALTER COLUMN "email_type" SET DATA TYPE "public"."enum_broadcasts_email_type" USING "email_type"::"public"."enum_broadcasts_email_type";
  DROP INDEX "broadcasts_top_banner_idx";
  DROP INDEX "broadcasts_bottom_banner_idx";
  ALTER TABLE "pages" DROP COLUMN "skip_policy_email";
  ALTER TABLE "_pages_v" DROP COLUMN "version_skip_policy_email";
  ALTER TABLE "broadcasts" DROP COLUMN "top_banner_id";
  ALTER TABLE "broadcasts" DROP COLUMN "top_banner_link";
  ALTER TABLE "broadcasts" DROP COLUMN "bottom_banner_id";
  ALTER TABLE "broadcasts" DROP COLUMN "bottom_banner_link";`)
}
