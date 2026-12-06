import fs from "node:fs";
import dns from "node:dns";
import net from "node:net";
import { randomUUID } from "node:crypto";
import { config as loadDotEnv } from "dotenv";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Payload } from "payload";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamily === "function") {
  net.setDefaultAutoSelectFamily(false);
}

if (fs.existsSync(".env")) loadDotEnv({ path: ".env", quiet: true });
if (fs.existsSync(".env.local")) loadDotEnv({ path: ".env.local", override: true, quiet: true });

const integration = describe.skipIf(process.env.PAYLOAD_INTEGRATION_TESTS !== "true");

integration("Videos collection integration", () => {
  let payload: Payload;

  beforeAll(async () => {
    const [{ default: config }, { getPayload }] = await Promise.all([
      import("@/payload.config"),
      import("payload"),
    ]);
    payload = await getPayload({ config });
  });

  afterAll(async () => {
    vi.restoreAllMocks();
    await payload?.destroy();
  });

  it("publishes a video through the Local API with no cover", async () => {
    const suffix = randomUUID().slice(0, 8);
    const fakeVideoId = `test${suffix.padEnd(7, "0").slice(0, 7)}`;
    const originalFetch = globalThis.fetch;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.startsWith("https://www.youtube.com/oembed")) {
          return new Response(
            JSON.stringify({
              title: `No Cover Integration ${suffix}`,
              author_name: "TerraLearn",
              thumbnail_url: `https://i.ytimg.com/vi/${fakeVideoId}/hqdefault.jpg`,
            }),
            { status: 200, headers: { "Content-Type": "application/json" } },
          );
        }
        if (url.includes("i.ytimg.com") || url.includes("img.youtube.com")) {
          return new Response(null, { status: 404 });
        }
        return originalFetch(input, init);
      }),
    );

    let createdId: number | null = null;
    try {
      const created = await payload.create({
        collection: "videos",
        data: {
          title: `No Cover Integration ${suffix}`,
          slug: `no-cover-integration-${suffix}`,
          youtubeUrl: `https://www.youtube.com/watch?v=${fakeVideoId}`,
          providerVideoId: fakeVideoId,
          sourceUrl: `https://www.youtube.com/watch?v=${fakeVideoId}`,
          thumbnailStatus: "pending",
          sortOrder: 0,
          _status: "published",
        },
        overrideAccess: true,
      });
      createdId = created.id;
      expect(created._status).toBe("published");
      expect(created.cover).toBeFalsy();
    } finally {
      if (createdId !== null) {
        await payload.delete({
          collection: "videos",
          id: createdId,
          overrideAccess: true,
        });
      }
    }
  });
});

