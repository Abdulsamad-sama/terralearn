import fs from "node:fs";
import dns from "node:dns";
import net from "node:net";
import { randomUUID } from "node:crypto";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamily === "function") {
  net.setDefaultAutoSelectFamily(false);
}
import { config as loadDotEnv } from "dotenv";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Payload } from "payload";

if (fs.existsSync(".env")) loadDotEnv({ path: ".env", quiet: true });
if (fs.existsSync(".env.local")) loadDotEnv({ path: ".env.local", override: true, quiet: true });

const integration = describe.skipIf(process.env.PAYLOAD_INTEGRATION_TESTS !== "true");

integration("CMS revalidation and repository updates", () => {
  let payload: Payload;
  let testPageSlug: string;
  let testPageId: number;
  let getPublishedPageBySlug: typeof import("@/lib/repositories/payload-page.repository").getPublishedPageBySlug;

  beforeAll(async () => {
    const [{ default: config }, { getPayload }, pageRepo] = await Promise.all([
      import("@/payload.config"),
      import("payload"),
      import("@/lib/repositories/payload-page.repository"),
    ]);
    getPublishedPageBySlug = pageRepo.getPublishedPageBySlug;
    payload = await getPayload({ config });

    testPageSlug = `revalidation-test-${randomUUID().slice(0, 8)}`;
    const page = await payload.create({
      collection: "pages",
      data: {
        title: "Initial Revalidation Test Title",
        slug: testPageSlug,
        _status: "published",
        sections: [
          {
            blockType: "hero",
            heading: "Initial Revalidation Test Hero Title",
            subheading: "Testing revalidation after publishing a change.",
            primaryLink: { label: "Explore", url: "/explore" },
            secondaryLink: { label: "Contact", url: "/contact" },
          },
        ],
      },
      overrideAccess: true,
      draft: false,
    });
    testPageId = page.id;
  }, 30000);

  afterAll(async () => {
    if (payload && testPageId) {
      await payload.delete({
        collection: "pages",
        id: testPageId,
        overrideAccess: true,
      });
    }
  });

  it("returns the updated content from repository after a page change is published", async () => {
    const initialPage = await getPublishedPageBySlug(testPageSlug);
    expect(initialPage).not.toBeNull();
    expect(initialPage?.title).toBe("Initial Revalidation Test Title");

    const updatedTitle = `Updated Title ${randomUUID().slice(0, 8)}`;
    await payload.update({
      collection: "pages",
      id: testPageId,
      data: {
        title: updatedTitle,
        _status: "published",
      },
      overrideAccess: true,
      draft: false,
    });

    const refreshedPage = await getPublishedPageBySlug(testPageSlug);
    expect(refreshedPage).not.toBeNull();
    expect(refreshedPage?.title).toBe(updatedTitle);
  });
});
