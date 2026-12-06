import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres';

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    -- Update home permissions for Editor
    UPDATE "roles_permissions" rp
    SET "read" = true, "create" = false, "update" = true, "delete" = false, "publish" = true
    FROM "roles" r
    WHERE r.id = rp._parent_id AND r.name = 'Editor' AND rp.resource = 'home';

    -- Update home permissions for Admin
    UPDATE "roles_permissions" rp
    SET "read" = true, "create" = true, "update" = true, "delete" = true, "publish" = true
    FROM "roles" r
    WHERE r.id = rp._parent_id AND r.name = 'Admin' AND rp.resource = 'home';

    -- Ensure siteSettings for Editor is read-only false / publish false
    UPDATE "roles_permissions" rp
    SET "read" = false, "create" = false, "update" = false, "delete" = false, "publish" = false
    FROM "roles" r
    WHERE r.id = rp._parent_id AND r.name = 'Editor' AND rp.resource = 'siteSettings';

    -- Ensure siteSettings for Admin has full access without publish (siteSettings has no drafts)
    UPDATE "roles_permissions" rp
    SET "read" = true, "create" = true, "update" = true, "delete" = true, "publish" = false
    FROM "roles" r
    WHERE r.id = rp._parent_id AND r.name = 'Admin' AND rp.resource = 'siteSettings';

    -- Update content resources for Editor to allow publishing
    UPDATE "roles_permissions" rp
    SET "publish" = true
    FROM "roles" r
    WHERE r.id = rp._parent_id AND r.name = 'Editor' AND rp.resource IN (
      'videos', 'categories', 'pages', 'faq', 'testimonials', 'logos',
      'announcements', 'events', 'campaigns', 'courses'
    );

    -- Drop require_approval_for_publish column from site_settings if it exists
    DO $$ BEGIN
      IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'site_settings' AND column_name = 'require_approval_for_publish'
      ) THEN
        ALTER TABLE "site_settings" DROP COLUMN "require_approval_for_publish";
      END IF;
    END $$;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "roles_permissions" rp
    SET "publish" = false
    FROM "roles" r
    WHERE r.id = rp._parent_id AND r.name = 'Editor';
  `);
}

