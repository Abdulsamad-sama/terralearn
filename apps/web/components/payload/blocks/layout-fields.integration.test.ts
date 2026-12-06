import fs from "node:fs";
import dns from "node:dns";
import net from "node:net";
import { randomUUID } from "node:crypto";
import { config as loadDotEnv } from "dotenv";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Payload } from "payload";
import { getPayload } from "payload";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamily === "function") {
  net.setDefaultAutoSelectFamily(false);
}

if (fs.existsSync(".env")) loadDotEnv({ path: ".env", quiet: true });
if (fs.existsSync(".env.local")) loadDotEnv({ path: ".env.local", override: true, quiet: true });

const integration = describe.skipIf(process.env.PAYLOAD_INTEGRATION_TESTS !== "true");

integration("Page section layout fields persistence", () => {
  let payload: Payload;

  beforeAll(async () => {
    const { default: config } = await import("@/payload.config");
    payload = await getPayload({ config, disableOnInit: true, key: "layout-fields-test" });
  });

  afterAll(async () => {
    await payload?.destroy();
  });

  it("persists and reads back layout values on Hero and Rich text sections", async () => {
    const slug = `layout-test-${randomUUID()}`;
    let createdId: number | string | null = null;

    try {
      const created = await payload.create({
        collection: "pages",
        overrideAccess: true,
        data: {
          title: "Layout Test Page",
          slug,
          _status: "published",
          sections: [
            {
              blockType: "hero",
              heading: "Hero Heading",
              subheading: "Hero Subheading",
              primaryLink: { label: "Explore", url: "/explore" },
              secondaryLink: { label: "About", url: "/about" },
              layout: {
                direction: "stacked",
                mediaSide: "left",
                textAlign: "center",
                paddingTop: "small",
                paddingBottom: "large",
              },
            },
            {
              blockType: "richText",
              content: {
                root: {
                  type: "root",
                  direction: null,
                  format: "",
                  indent: 0,
                  version: 1,
                  children: [
                    {
                      type: "paragraph",
                      direction: null,
                      format: "",
                      indent: 0,
                      version: 1,
                      children: [{ type: "text", text: "Body", detail: 0, format: 0, mode: "normal", style: "", version: 1 }],
                    },
                  ],
                },
              },
              layout: {
                textAlign: "right",
                width: "wide",
                paddingTop: "none",
                paddingBottom: "default",
              },
            },
          ],
        },
      });
      createdId = created.id;

      const readBack = await payload.findByID({
        collection: "pages",
        id: createdId,
        overrideAccess: true,
      });

      const hero = readBack.sections?.[0];
      expect(hero?.blockType).toBe("hero");
      if (hero?.blockType === "hero") {
        expect(hero.layout?.direction).toBe("stacked");
        expect(hero.layout?.mediaSide).toBe("left");
        expect(hero.layout?.textAlign).toBe("center");
        expect(hero.layout?.paddingTop).toBe("small");
        expect(hero.layout?.paddingBottom).toBe("large");
      }

      const richText = readBack.sections?.[1];
      expect(richText?.blockType).toBe("richText");
      if (richText?.blockType === "richText") {
        expect(richText.layout?.textAlign).toBe("right");
        expect(richText.layout?.width).toBe("wide");
        expect(richText.layout?.paddingTop).toBe("none");
        expect(richText.layout?.paddingBottom).toBe("default");
      }
    } finally {
      if (createdId !== null) {
        await payload.delete({ collection: "pages", id: createdId, overrideAccess: true });
      }
    }
  });

  it("reads back empty layout when no layout options are provided", async () => {
    const slug = `layout-empty-${randomUUID()}`;
    let createdId: number | string | null = null;

    try {
      const created = await payload.create({
        collection: "pages",
        overrideAccess: true,
        data: {
          title: "Empty Layout Test Page",
          slug,
          _status: "published",
          sections: [
            {
              blockType: "hero",
              heading: "Default Hero",
              subheading: "Default Subheading",
              primaryLink: { label: "Explore", url: "/explore" },
              secondaryLink: { label: "About", url: "/about" },
            },
          ],
        },
      });
      createdId = created.id;

      const readBack = await payload.findByID({
        collection: "pages",
        id: createdId,
        overrideAccess: true,
      });

      const hero = readBack.sections?.[0];
      expect(hero?.blockType).toBe("hero");
      if (hero?.blockType === "hero") {
        expect(hero.layout?.direction ?? null).toBeNull();
        expect(hero.layout?.mediaSide ?? null).toBeNull();
        expect(hero.layout?.textAlign ?? null).toBeNull();
        expect(hero.layout?.paddingTop ?? null).toBeNull();
        expect(hero.layout?.paddingBottom ?? null).toBeNull();
      }
    } finally {
      if (createdId !== null) {
        await payload.delete({ collection: "pages", id: createdId, overrideAccess: true });
      }
    }
  });
});
