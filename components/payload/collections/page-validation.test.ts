import { describe, expect, it } from "vitest";
import { hasRenderablePageHeading, pageRevalidationPaths, uniqueCopySlug, validatePageSlugValue } from "@/components/payload/collections/page-validation";

describe("page validation", () => {
  it("accepts lowercase kebab slugs and rejects reserved or malformed routes", () => {
    expect(validatePageSlugValue("climate-stories")).toBe(true);
    expect(validatePageSlugValue("categories")).not.toBe(true);
    expect(validatePageSlugValue("home")).not.toBe(true);
    expect(validatePageSlugValue("Upper Case")).not.toBe(true);
    expect(validatePageSlugValue("")).not.toBe(true);
  });

  it("generates a unique copy name for duplicate actions", () => {
    expect(uniqueCopySlug("about-us", new Set())).toBe("about-us");
    expect(uniqueCopySlug("about-us", new Set(["about-us"]))).toBe("about-us-copy");
    expect(uniqueCopySlug("about-us", new Set(["about-us", "about-us-copy"]))).toBe("about-us-copy-2");
  });

  it("revalidates both old and new page routes on rename and the existing route on unpublish/delete", () => {
    expect(pageRevalidationPaths("about", "about-us")).toEqual(["/about", "/about-us"]);
    expect(pageRevalidationPaths("about")).toEqual(["/about"]);
    expect(pageRevalidationPaths(undefined, "about")).toEqual(["/about"]);
  });

  it("requires a hero or another heading-bearing section for publication", () => {
    expect(hasRenderablePageHeading([{ blockType: "richText" }])).toBe(false);
    expect(hasRenderablePageHeading([{ blockType: "hero", heading: "Welcome" }])).toBe(true);
    expect(hasRenderablePageHeading([{ blockType: "textMedia", heading: "Our approach" }])).toBe(true);
    expect(hasRenderablePageHeading([
      { blockType: "hero", heading: "First" },
      { blockType: "hero", heading: "Second" },
    ])).toBe(false);
    expect(hasRenderablePageHeading([{ blockType: "hero", heading: " " }])).toBe(false);
  });
});
