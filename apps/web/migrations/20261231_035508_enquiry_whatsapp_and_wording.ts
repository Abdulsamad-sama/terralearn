import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Brings pages already saved in /admin up to date. Only the original wording and links are changed. */
async function updateSavedWords(db: MigrateUpArgs['db']): Promise<void> {
  await db.execute(sql`
  UPDATE "footer_columns_links" SET "url" = '/partner-with-us' WHERE "url" = '/contact' AND "label" ~* '^general (inquir|enquir)';
  UPDATE "demo_page" SET "success_message" = 'We have received your request. Someone from our team will reach out to you to agree on a time.' WHERE "success_message" = 'We have your request. Someone from our team will email you to agree a time.';
  UPDATE "demo_page" SET "whats_app_number" = '+2347068123665' WHERE COALESCE("whats_app_number", '') = '';
  UPDATE "partner_page" SET "success_message" = 'We have received your message. Someone from our team will reach out to you.' WHERE "success_message" = 'We have your message. Someone from our team will email you to talk about it.';
  UPDATE "partner_page" SET "whats_app_number" = '+2347068123665', "whats_app_label" = 'Reach us on WhatsApp', "whats_app_message" = 'Hello TerraLearn, I''d like to get in touch.';
  UPDATE "partner_page" SET "form_message_label" = 'Tell us what you have in mind' WHERE "form_message_label" = 'How would you like to work together?';
  UPDATE "partner_page" SET "form_message_placeholder" = 'A question or an early idea is enough' WHERE "form_message_placeholder" = 'An early idea is enough';
  UPDATE "partner_page_form_interests" AS "choice" SET "_order" = "choice"."_order" + 1 FROM "partner_page_form_interests" AS "old" WHERE "old"."label" = 'Creating stories' AND "old"."_parent_id" = "choice"."_parent_id" AND "choice"."_order" < "old"."_order";
  UPDATE "partner_page_form_interests" SET "label" = 'I have a question', "_order" = 1, "organisation_optional" = true WHERE "label" = 'Creating stories';`)
}

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "partner_page" ADD COLUMN "whats_app_number" varchar;
  ALTER TABLE "partner_page" ADD COLUMN "whats_app_label" varchar;
  ALTER TABLE "partner_page" ADD COLUMN "whats_app_message" varchar;
  ALTER TABLE "partner_page_form_interests" ADD COLUMN "organisation_optional" boolean DEFAULT false;`)
  await updateSavedWords(db)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "partner_page" DROP COLUMN "whats_app_number";
  ALTER TABLE "partner_page" DROP COLUMN "whats_app_label";
  ALTER TABLE "partner_page" DROP COLUMN "whats_app_message";
  ALTER TABLE "partner_page_form_interests" DROP COLUMN "organisation_optional";`)
}
