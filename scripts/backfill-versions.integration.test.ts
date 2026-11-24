import fs from "node:fs";
import dns from "node:dns";
import net from "node:net";
import { randomUUID } from "node:crypto";
import { config as loadDotEnv } from "dotenv";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Payload } from "payload";
import { backfillCollection, backfillGlobal } from "./backfill-versions";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamily === "function") {
  net.setDefaultAutoSelectFamily(false);
}

if (fs.existsSync(".env")) loadDotEnv({ path: ".env", quiet: true });
if (fs.existsSync(".env.local")) loadDotEnv({ path: ".env.local", override: true, quiet: true });

const integration = describe.skipIf(process.env.PAYLOAD_INTEGRATION_TESTS !== "true");

integration("backfill-versions integration tests", () => {
  let payload: Payload;
  const createdPageIds: number[] = [];

  beforeAll(async () => {
    const [{ default: config }, { getPayload }] = await Promise.all([
      import("@/payload.config"),
      import("payload"),
    ]);
    payload = await getPayload({ config });
  }, 30000);

  afterAll(async () => {
    if (payload) {
      for (const id of createdPageIds) {
        try {
          await payload.delete({
            collection: "pages",
            id,
            overrideAccess: true,
            context: { skipAudit: true, skipRevalidate: true },
          });
        } catch {
          try {
            await payload.db.deleteVersions({
              collection: "pages",
              where: { parent: { equals: id } },
            });
            await payload.db.deleteOne({
              collection: "pages",
              where: { id: { equals: id } },
            });
          } catch {}
        }
      }
      await payload.destroy();
    }
  });

  it("backfills missing draft version rows for pages collection without mutating main table", async () => {
    const testPrefix = `backfill-test-${randomUUID().slice(0, 8)}`;
    const pageSlugs = [
      `${testPrefix}-1`,
      `${testPrefix}-2`,
      `${testPrefix}-3`,
    ];

    // 1. Insert three pages with payload.db.create (main table only, no version created)
    for (const slug of pageSlugs) {
      const created = await payload.db.create({
        collection: "pages",
        data: {
          title: `Test Page ${slug}`,
          slug,
          _status: "published",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          sections: [
            {
              blockType: "hero",
              heading: "Hero Heading",
              subheading: "Hero Subheading",
              primaryLink: { label: "Explore", url: "/explore" },
              secondaryLink: { label: "Contact", url: "/contact" },
            },
          ],
        },
      });
      createdPageIds.push(created.id as number);
    }
    expect(createdPageIds).toHaveLength(3);

    // 2. Assert the admin-style find (draft: true) returns 0 of them
    const adminFindBefore = await payload.find({
      collection: "pages",
      draft: true,
      where: { id: { in: createdPageIds } },
      overrideAccess: true,
    });
    expect(adminFindBefore.docs).toHaveLength(0);

    // Assert public read (draft: false) returns all 3
    const publicFindBefore = await payload.find({
      collection: "pages",
      draft: false,
      where: { id: { in: createdPageIds } },
      overrideAccess: true,
    });
    expect(publicFindBefore.docs).toHaveLength(3);

    // 3. Run the backfill function for the pages collection
    const backfillResult = await backfillCollection(payload, "pages");
    expect(backfillResult.docsFound).toBeGreaterThanOrEqual(3);
    expect(backfillResult.versionsCreated).toBeGreaterThanOrEqual(3);

    // 4. Assert draft: true now returns all three and draft: false is unchanged
    const adminFindAfter = await payload.find({
      collection: "pages",
      draft: true,
      where: { id: { in: createdPageIds } },
      overrideAccess: true,
    });
    expect(adminFindAfter.docs).toHaveLength(3);

    const publicFindAfter = await payload.find({
      collection: "pages",
      draft: false,
      where: { id: { in: createdPageIds } },
      overrideAccess: true,
    });
    expect(publicFindAfter.docs).toHaveLength(3);

    // 5. Run it again and assert zero new versions (idempotence)
    const secondRunResult = await backfillCollection(payload, "pages");
    expect(secondRunResult.versionsCreated).toBe(0);
    expect(secondRunResult.skipped).toBeGreaterThanOrEqual(3);
  });

  it("safely and idempotently handles home global without touching real content", async () => {
    const homeDoc = await payload.findGlobal({
      slug: "home",
      depth: 0,
      draft: false,
      overrideAccess: true,
    });

    if (!homeDoc || Object.keys(homeDoc).length === 0) {
      // Home not found or uninitialized in database
      const result = await backfillGlobal(payload, "home");
      expect(result.docsFound).toBe(0);
      expect(result.versionsCreated).toBe(0);
      return;
    }

    const versionCount = await payload.countGlobalVersions({
      global: "home",
      overrideAccess: true,
    });

    if (versionCount.totalDocs > 0) {
      // Home already has versions: backfill must be a no-op (skipped) and never overwrite existing versions
      const result = await backfillGlobal(payload, "home");
      expect(result.docsFound).toBe(1);
      expect(result.versionsCreated).toBe(0);
      expect(result.skipped).toBe(1);

      const afterCount = await payload.countGlobalVersions({
        global: "home",
        overrideAccess: true,
      });
      expect(afterCount.totalDocs).toBe(versionCount.totalDocs);
    } else {
      // Home had 0 versions: backfill should create exactly one
      const result = await backfillGlobal(payload, "home");
      expect(result.docsFound).toBe(1);
      expect(result.versionsCreated).toBe(1);
      expect(result.skipped).toBe(0);

      // Subsequent run creates zero new versions
      const secondRun = await backfillGlobal(payload, "home");
      expect(secondRun.versionsCreated).toBe(0);
      expect(secondRun.skipped).toBe(1);
    }
  });
});

