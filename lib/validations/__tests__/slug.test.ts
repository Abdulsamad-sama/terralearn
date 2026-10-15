import { describe, it, expect } from "vitest";
import { isReservedSlug, slugify, slugField, RESERVED_SLUGS } from "@/lib/validations/slug";

describe("Slug Utilities & Reserved Slugs", () => {
  it("correctly identifies reserved slugs", () => {
    expect(isReservedSlug("topics")).toBe(true);
    expect(isReservedSlug("TOPICS")).toBe(true);
    expect(isReservedSlug("categories")).toBe(true);
    expect(isReservedSlug("CATEGORIES")).toBe(true);
    expect(isReservedSlug("explore")).toBe(true);
    expect(isReservedSlug("admin")).toBe(true);
    expect(isReservedSlug("courses")).toBe(true);
  });

  it("permits standard non-reserved content slugs", () => {
    expect(isReservedSlug("plastic-recycling-in-kano")).toBe(false);
    expect(isReservedSlug("clean-solar-energy")).toBe(false);
    expect(isReservedSlug("topic-overview")).toBe(false);
  });

  it("slugifies text into URL-safe kebab-case strings", () => {
    expect(slugify("Clean Energy in Lagos!")).toBe("clean-energy-in-lagos");
    expect(slugify("  Plastic Waste: What You Need to Know? ")).toBe("plastic-waste-what-you-need-to-know");
    expect(slugify("Multiple   Spaces & Special #Chars")).toBe("multiple-spaces-special-chars");
  });

  it("validates valid slugs using slugField schema", () => {
    const valid = slugField.safeParse("solar-power-basics");
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data).toBe("solar-power-basics");
    }
  });

  it("blocks the legacy topics and new categories route slugs in slugField schema", () => {
    const reservedResult = slugField.safeParse("topics");
    expect(reservedResult.success).toBe(false);
    expect(slugField.safeParse("categories").success).toBe(false);
    if (!reservedResult.success) {
      expect(reservedResult.error.issues[0]?.message).toContain("reserved");
    }
  });

  it("blocks all RESERVED_SLUGS list entries in slugField schema", () => {
    for (const reserved of RESERVED_SLUGS) {
      const result = slugField.safeParse(reserved);
      expect(result.success, `Slug '${reserved}' should be blocked`).toBe(false);
    }
  });

  it("rejects invalid characters, uppercase, and spaces in slugField", () => {
    expect(slugField.safeParse("Not-A-Slug").success).toBe(false);
    expect(slugField.safeParse("spaces in slug").success).toBe(false);
    expect(slugField.safeParse("slug_with_underscores").success).toBe(false);
    expect(slugField.safeParse("-leading-dash").success).toBe(false);
    expect(slugField.safeParse("trailing-dash-").success).toBe(false);
  });
});
