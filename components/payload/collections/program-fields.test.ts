import { describe, expect, it } from "vitest";
import { validateProgramData } from "@/components/payload/collections/program-fields";

describe("program fields cross-field validation", () => {
  it("accepts absent optional dates and CTAs", () => {
    expect(validateProgramData({ title: "Course" }, undefined)).toBe(true);
  });

  it("requires an end date to be on or after the start date", () => {
    expect(validateProgramData({ startsAt: "2026-06-05T10:00:00.000Z", endsAt: "2026-06-05T09:59:00.000Z" }, undefined))
      .toBe("End date must be on or after start date.");
    expect(validateProgramData({ startsAt: "2026-06-05T10:00:00.000Z", endsAt: "2026-06-05T10:00:00.000Z" }, undefined))
      .toBe(true);
  });

  it("allows only HTTPS registration URLs and requires a CTA label when present", () => {
    expect(validateProgramData({ ctaUrl: "http://example.test/register", ctaLabel: "Register" }, undefined))
      .toBe("Registration links must use HTTPS.");
    expect(validateProgramData({ ctaUrl: "https://example.test/register" }, undefined))
      .toBe("A CTA label is required when a registration URL is set.");
    expect(validateProgramData({ ctaUrl: "https://example.test/register", ctaLabel: "Register" }, undefined))
      .toBe(true);
  });

  it("validates omitted update fields against their saved values", () => {
    expect(validateProgramData({ endsAt: "2026-06-05T09:00:00.000Z" }, { startsAt: "2026-06-05T10:00:00.000Z" }))
      .toBe("End date must be on or after start date.");
    expect(validateProgramData({ ctaLabel: "" }, { ctaUrl: "https://example.test/register" }))
      .toBe("A CTA label is required when a registration URL is set.");
  });
});
