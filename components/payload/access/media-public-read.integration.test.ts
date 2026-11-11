import fs from "node:fs";
import dns from "node:dns";
import net from "node:net";
import { randomUUID } from "node:crypto";
import { config as loadDotEnv } from "dotenv";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Payload } from "payload";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamily === "function") {
  net.setDefaultAutoSelectFamily(false);
}

if (fs.existsSync(".env")) loadDotEnv({ path: ".env", quiet: true });
if (fs.existsSync(".env.local")) loadDotEnv({ path: ".env.local", override: true, quiet: true });

const integration = describe.skipIf(process.env.PAYLOAD_INTEGRATION_TESTS !== "true");

integration("Media collection public read access", () => {
  let payload: Payload;

  beforeAll(async () => {
    const [{ default: config }, { getPayload }] = await Promise.all([
      import("@/payload.config"),
      import("payload"),
    ]);
    payload = await getPayload({ config });
  }, 30000);

  afterAll(async () => {
    if (payload) await payload.destroy();
  });

  it("allows unauthenticated public read for media documents", async () => {
    // payload.db.create directly inserts into DB and skips storage plugin upload hooks
    const testDoc = await payload.db.create({
      collection: "media",
      data: {
        altText: "Public Media Read Integration Test Image",
        filename: `test-media-${randomUUID()}.png`,
        mimeType: "image/png",
        filesize: 1024,
      },
    });

    const mediaId = testDoc.id as number;
    expect(mediaId).toBeDefined();

    try {
      // Unauthenticated query with overrideAccess: false simulates public visitor
      const doc = await payload.findByID({
        collection: "media",
        id: mediaId,
        depth: 0,
        overrideAccess: false,
      });

      expect(doc).toBeDefined();
      expect(doc.id).toBe(mediaId);
    } finally {
      await payload.db.deleteOne({
        collection: "media",
        where: { id: { equals: mediaId } },
      });
    }
  }, 30000);
});

