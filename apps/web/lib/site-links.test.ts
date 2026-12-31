import { describe, expect, it, vi } from "vitest";
import { isDesignedPath, normalizeSiteLink, pageSlugOf, sitePathOf } from "@/lib/site-links";
import { validateSiteLink } from "@/components/payload/globals/site-link";

describe("site links", () => {
  it("points #section links at the homepage so they work from every page", () => {
    expect(normalizeSiteLink("#faqs")).toBe("/#faqs");
    expect(normalizeSiteLink(" /about ")).toBe("/about");
    expect(normalizeSiteLink("https://example.com/#x")).toBe("https://example.com/#x");
  });

  it("finds the page part of on-site links only", () => {
    expect(sitePathOf("/about#team")).toBe("/about");
    expect(sitePathOf("/contact/")).toBe("/contact");
    expect(sitePathOf("#faqs")).toBe("/");
    expect(sitePathOf("https://instagram.com/x")).toBeNull();
    expect(sitePathOf("mailto:hi@example.com")).toBeNull();
  });

  it("knows the designed pages and single-segment Pages slugs", () => {
    expect(isDesignedPath("/about")).toBe(true);
    expect(isDesignedPath("/explore/some-video")).toBe(true);
    expect(isDesignedPath("/aboutPage")).toBe(false);
    expect(pageSlugOf("/impact")).toBe("impact");
    expect(pageSlugOf("/aboutPage")).toBeNull();
  });
});

describe("validateSiteLink", () => {
  const reqWithPages = (slugs: string[]) =>
    ({ req: { payload: { find: vi.fn().mockResolvedValue({ docs: slugs.map((slug) => ({ slug })) }) } } }) as never;

  it("accepts designed pages, Pages entries and other websites", async () => {
    const args = reqWithPages(["impact", "contact"]);
    for (const url of ["/", "/about", "/#faqs", "#faqs", "/impact", "/contact#form", "https://instagram.com", "mailto:hi@example.com"]) {
      expect(await validateSiteLink(url, args)).toBe(true);
    }
  });

  it("refuses an on-site link to a page that does not exist", async () => {
    const result = await validateSiteLink("/aboutPage", reqWithPages(["impact"]));
    expect(result).toContain("There is no page at /aboutPage");
    expect(await validateSiteLink("/donate", reqWithPages(["impact"]))).toContain("/donate");
    for (const path of ["/pricing", "/book-a-demo", "/partner-with-us"]) {
      expect(await validateSiteLink(path, reqWithPages(["impact"]))).toBe(true);
    }
  });

  it("refuses links in the wrong format, and does not block saving when Pages can't be read", async () => {
    expect(await validateSiteLink("www.instagram.com", reqWithPages([]))).toContain("Links must start with");
    const broken = { req: { payload: { find: vi.fn().mockRejectedValue(new Error("db down")) } } } as never;
    expect(await validateSiteLink("/impact", broken)).toBe(true);
  });
});
