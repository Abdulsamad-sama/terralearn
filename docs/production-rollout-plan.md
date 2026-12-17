# TerraLearn V1 Production Rollout Plan (SQL Review)

> **Important**: Production uses a separate Neon branch that is **not** migration-tracked (`payload migrate` warns about dev mode / data loss). **Do not run `payload migrate` against production** until the database is cleanly baselined. Review and run the SQL below in order against a **backup Neon branch first**, then production.

---

## 0. Pre-flight Safety Checklist

1. Create a **Neon backup branch** of `production` before executing any SQL.
2. Create a **throwaway rehearsal branch** from `production` and run Steps 1–4 there first.
3. Verify `/admin` login, `Admin` role permissions, header/footer navigation, and public pages on the rehearsal branch before touching `production`.

---

## 1. Fix `Admin` & `Editor` Role Permissions (`enum_roles_permissions_resource` + `roles_permissions`)

> **PostgreSQL rule**: `ALTER TYPE ... ADD VALUE IF NOT EXISTS` **must** run outside any transaction that uses the new enum value (`'navigation'`). Run Statement 1A first, then Statement 1B.

### 1A. Add `'navigation'` to `enum_roles_permissions_resource` (run standalone)

```sql
ALTER TYPE "public"."enum_roles_permissions_resource" ADD VALUE IF NOT EXISTS 'navigation';
```

### 1B. Reconcile `Admin` and `Editor` permissions (idempotent)

```sql
BEGIN;

-- Ensure Admin has a 'navigation' permission row
INSERT INTO "public"."roles_permissions" ("id", "_order", "_parent_id", "resource", "read", "create", "update", "delete", "publish")
SELECT
  gen_random_uuid()::text,
  COALESCE((SELECT MAX("_order") + 1 FROM "public"."roles_permissions" WHERE "_parent_id" = r."id"), 0),
  r."id",
  'navigation',
  true, true, true, true, false
FROM "public"."roles" r
WHERE r."name" = 'Admin'
  AND NOT EXISTS (
    SELECT 1 FROM "public"."roles_permissions" rp
    WHERE rp."_parent_id" = r."id" AND rp."resource" = 'navigation'
  );

-- Ensure Editor has a 'navigation' permission row (read-only false)
INSERT INTO "public"."roles_permissions" ("id", "_order", "_parent_id", "resource", "read", "create", "update", "delete", "publish")
SELECT
  gen_random_uuid()::text,
  COALESCE((SELECT MAX("_order") + 1 FROM "public"."roles_permissions" WHERE "_parent_id" = r."id"), 0),
  r."id",
  'navigation',
  false, false, false, false, false
FROM "public"."roles" r
WHERE r."name" = 'Editor'
  AND NOT EXISTS (
    SELECT 1 FROM "public"."roles_permissions" rp
    WHERE rp."_parent_id" = r."id" AND rp."resource" = 'navigation'
  );

-- Reconcile Admin permissions across system & content resources
UPDATE "public"."roles_permissions" rp
SET "read" = true, "create" = true, "update" = true, "delete" = true,
    "publish" = CASE WHEN rp."resource" IN ('media', 'subscribers', 'inquiries', 'waitlist', 'siteSettings', 'navigation') THEN false ELSE true END
FROM "public"."roles" r
WHERE r."id" = rp."_parent_id" AND r."name" = 'Admin';

-- Reconcile Editor permissions (can publish content, cannot edit system admin globals)
UPDATE "public"."roles_permissions" rp
SET "read" = true, "create" = false, "update" = true, "delete" = false, "publish" = true
FROM "public"."roles" r
WHERE r."id" = rp."_parent_id" AND r."name" = 'Editor' AND rp."resource" = 'home';

UPDATE "public"."roles_permissions" rp
SET "read" = false, "create" = false, "update" = false, "delete" = false, "publish" = false
FROM "public"."roles" r
WHERE r."id" = rp."_parent_id" AND r."name" = 'Editor' AND rp."resource" IN ('siteSettings', 'navigation');

UPDATE "public"."roles_permissions" rp
SET "publish" = true
FROM "public"."roles" r
WHERE r."id" = rp."_parent_id" AND r."name" = 'Editor'
  AND rp."resource" IN ('videos', 'categories', 'pages', 'faq', 'testimonials', 'logos', 'announcements', 'events', 'campaigns', 'courses');

COMMIT;
```

---

## 2. Create & Seed `navigation` Global Tables (Fixes Empty Header/Footer Links)

```sql
BEGIN;

CREATE TABLE IF NOT EXISTS "public"."navigation" (
  "id" serial PRIMARY KEY NOT NULL,
  "cta_label" varchar DEFAULT 'Get started' NOT NULL,
  "cta_url" varchar DEFAULT '/get-involved' NOT NULL,
  "cta_page_id" integer,
  "updated_at" timestamp(3) with time zone,
  "created_at" timestamp(3) with time zone
);

CREATE TABLE IF NOT EXISTS "public"."navigation_header_items" (
  "_order" integer NOT NULL,
  "_parent_id" integer NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "label" varchar NOT NULL,
  "url" varchar NOT NULL,
  "page_id" integer
);

CREATE TABLE IF NOT EXISTS "public"."navigation_footer_links" (
  "_order" integer NOT NULL,
  "_parent_id" integer NOT NULL,
  "id" varchar PRIMARY KEY NOT NULL,
  "label" varchar NOT NULL,
  "url" varchar NOT NULL,
  "page_id" integer
);

DO $$ BEGIN
  ALTER TABLE "public"."navigation" ADD CONSTRAINT "navigation_cta_page_id_pages_id_fk" FOREIGN KEY ("cta_page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "public"."navigation_header_items" ADD CONSTRAINT "navigation_header_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "public"."navigation_header_items" ADD CONSTRAINT "navigation_header_items_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "public"."navigation_footer_links" ADD CONSTRAINT "navigation_footer_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  ALTER TABLE "public"."navigation_footer_links" ADD CONSTRAINT "navigation_footer_links_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null; END $$;

CREATE INDEX IF NOT EXISTS "navigation_cta_page_idx" ON "public"."navigation" USING btree ("cta_page_id");
CREATE INDEX IF NOT EXISTS "navigation_header_items_order_idx" ON "public"."navigation_header_items" USING btree ("_order");
CREATE INDEX IF NOT EXISTS "navigation_header_items_parent_id_idx" ON "public"."navigation_header_items" USING btree ("_parent_id");
CREATE INDEX IF NOT EXISTS "navigation_header_items_page_idx" ON "public"."navigation_header_items" USING btree ("page_id");
CREATE INDEX IF NOT EXISTS "navigation_footer_links_order_idx" ON "public"."navigation_footer_links" USING btree ("_order");
CREATE INDEX IF NOT EXISTS "navigation_footer_links_parent_id_idx" ON "public"."navigation_footer_links" USING btree ("_parent_id");
CREATE INDEX IF NOT EXISTS "navigation_footer_links_page_idx" ON "public"."navigation_footer_links" USING btree ("page_id");

-- Ensure navigation singleton row exists
INSERT INTO "public"."navigation" ("id", "cta_label", "cta_url", "created_at", "updated_at")
SELECT 1, 'Get started', '/get-involved', NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM "public"."navigation");

-- Seed header links only if currently empty (/learn excluded as out of scope for V1)
INSERT INTO "public"."navigation_header_items" ("_order", "_parent_id", "id", "label", "url")
SELECT v."_order", n."id", v."id", v."label", v."url"
FROM (SELECT MIN("id") AS "id" FROM "public"."navigation") n
CROSS JOIN (
  VALUES
    (0, 'nav-hdr-how-it-works', 'How it works', '/about'),
    (1, 'nav-hdr-explore-stem', 'Explore STEM', '/courses'),
    (2, 'nav-hdr-pricing', 'Pricing', '/pricing'),
    (3, 'nav-hdr-sdg-stories', 'SDG stories', '/explore'),
    (4, 'nav-hdr-for-schools', 'For schools', '/partners')
) AS v("_order", "id", "label", "url")
WHERE NOT EXISTS (SELECT 1 FROM "public"."navigation_header_items");

-- Seed footer links only if currently empty
INSERT INTO "public"."navigation_footer_links" ("_order", "_parent_id", "id", "label", "url")
SELECT v."_order", n."id", v."id", v."label", v."url"
FROM (SELECT MIN("id") AS "id" FROM "public"."navigation") n
CROSS JOIN (
  VALUES
    (0, 'nav-ftr-approach', 'Our approach', '/about'),
    (1, 'nav-ftr-courses', 'STEM courses', '/courses'),
    (2, 'nav-ftr-sdg', 'SDG stories', '/explore'),
    (3, 'nav-ftr-partners', 'Schools & NGOs', '/partners'),
    (4, 'nav-ftr-pricing', 'Pricing', '/pricing'),
    (5, 'nav-ftr-contact', 'Contact', '/contact'),
    (6, 'nav-ftr-privacy', 'Privacy Policy', '/privacy'),
    (7, 'nav-ftr-terms', 'Terms of Service', '/terms')
) AS v("_order", "id", "label", "url")
WHERE NOT EXISTS (SELECT 1 FROM "public"."navigation_footer_links");

COMMIT;
```

---

## 3. Redesign Schema (`divider_*` columns + New Editable Section Library Tables)

The full Drizzle/PostgreSQL DDL for the new `divider` columns (on existing `pages_blocks_*`, `_pages_v_blocks_*`, `home_blocks_*`, `_home_v_blocks_*` tables) and the 6 new section block tables (`marquee`, `steps_grid`, `subjects_list`, `mascot_grid`, `pathway_cards`, `pricing_cards` across `pages`, `_pages_v`, `home`, `_home_v`) is generated in:

- [`apps/web/migrations/20261215_210512_redesign_sections_and_dividers.ts`](file:///home/tomio/Documents/repo/Terralearn/terralearn/apps/web/migrations/20261215_210512_redesign_sections_and_dividers.ts)

### Notes before applying Section 3 SQL to Production:
1. If production already has any `layout_header_direction` rows set to `'responsive'`, they are safely mapped to `'row'` in that migration's `USING (CASE WHEN "layout_header_direction" = 'responsive' THEN 'row' ELSE "layout_header_direction" END)` clause.
2. Lexical `TextStateFeature` (word-level font, weight, italic, and colour) stores state inside the existing JSONB `content` column — **no additional SQL is required** for Lexical formatting.
3. After deploying the new code and applying the SQL on production, verify:
   - `/admin` loads cleanly and `Admin` can edit Navigation, Site Settings, Home, and Pages.
   - Header and Footer display the seeded links (with Ayo peeking out of the footer).
   - `/pricing` and `/get-involved?role=ngo` render cleanly.

