import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   -- allow-destructive: only changes the default text of the For Organisations button; no data is touched
  ALTER TABLE "schools_page" ALTER COLUMN "organisations_button_label" SET DEFAULT 'Bring TerraLearn to Your Organisation';
  ALTER TABLE "schools_page" ALTER COLUMN "organisations_button_url" SET DEFAULT '/contact';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "schools_page" ALTER COLUMN "organisations_button_label" SET DEFAULT 'Explore Partnership Opportunities';
  ALTER TABLE "schools_page" ALTER COLUMN "organisations_button_url" SET DEFAULT '/get-involved';`)
}
