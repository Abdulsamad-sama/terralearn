import { describe, expect, it } from "vitest";
import { calculateSEOHealth } from "@/components/payload/collections/seo-health";

describe("page SEO health", () => {
  it("scores complete metadata, a single hero, alt text, and internal links as good", () => {
    const checks = calculateSEOHealth({
      metaTitle: "TerraLearn | Environmental learning through stories",
      metaDescription: "Discover African environmental stories that help young people connect with their communities and take action for a more sustainable future.",
      hasShareImage: true,
      slug: "about-terralearn",
      sections: [{
        blockType: "hero",
        heading: "Learn through stories",
        image: { altText: "Young people planting a tree" },
        primaryLink: { url: "/explore" },
      }],
    });
    expect(checks.every(({ status }) => status === "good")).toBe(true);
  });

  it("flags missing metadata, invalid slugs, multiple heroes, unsafe image alt coverage, and no internal links", () => {
    const checks = calculateSEOHealth({
      metaTitle: "Short",
      metaDescription: "Brief",
      hasShareImage: false,
      slug: "Not a slug",
      sections: [
        { blockType: "hero", heading: "First", image: { altText: " " } },
        { blockType: "hero", heading: "Second", primaryLink: { url: "https://example.org" } },
      ],
    });
    expect(checks.filter(({ status }) => status === "bad").map(({ id }) => id)).toEqual(
      expect.arrayContaining(["slug", "h1", "image-alt"]),
    );
    expect(checks.find(({ id }) => id === "internal-link")?.status).toBe("improvement");
  });

  it("uses the page title as the single H1 when there is no Hero", () => {
    const checks = calculateSEOHealth({
      metaTitle: "TerraLearn Page Title Is Long Enough",
      metaDescription: "This description has enough characters to satisfy the basic recommended range for search results.",
      hasShareImage: true,
      slug: "legal-page",
      sections: [{ blockType: "richText", content: { root: { children: [{ type: "heading", tag: "h2" }] } } }],
    });
    expect(checks.find(({ id }) => id === "h1")?.status).toBe("good");
  });
});
