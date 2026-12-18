import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_page" ADD COLUMN "faq_all_faqs_label" varchar DEFAULT 'See all FAQs';
  ALTER TABLE "home_page" ADD COLUMN "faq_all_faqs_url" varchar DEFAULT '/faqs';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_page" DROP COLUMN "faq_all_faqs_label";
  ALTER TABLE "home_page" DROP COLUMN "faq_all_faqs_url";`)
}
