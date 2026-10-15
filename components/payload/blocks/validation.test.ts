import { describe, expect, it } from "vitest";
import { safePageLink } from "@/components/payload/blocks/validation";

describe("safePageLink", () => {
  it.each(["/", "/about", "/categories/forest-guardians", "/explore/video-title?from=home"]) (
    "accepts approved internal path %s",
    (url) => expect(safePageLink(url)).toBe(true),
  );

  it.each([
    "javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "//example.com/path",
    "/admin/users",
    "https://terralearn.org.evil.test/page",
    "https://person:secret@example.com/path",
  ])("rejects unsafe link %s", (url) => {
    expect(safePageLink(url)).not.toBe(true);
  });

  it("accepts ordinary HTTPS external links", () => {
    expect(safePageLink("https://example.org/resource")).toBe(true);
  });

  it("accepts a mailto link for a valid email address", () => {
    expect(safePageLink("mailto:hello@terralearn.org")).toBe(true);
    expect(safePageLink("mailto:not-an-email")).not.toBe(true);
  });
});
