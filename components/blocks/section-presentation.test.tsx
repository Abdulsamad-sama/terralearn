import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/waitlist-form", () => ({ WaitlistForm: () => null }));
vi.mock("@/components/inquiry-form", () => ({ InquiryForm: () => null }));
vi.mock("@/components/newsletter-form", () => ({ NewsletterForm: () => null }));
vi.mock("@/components/admin/video-player", () => ({ VideoPlayer: () => null }));

import { renderToStaticMarkup } from "react-dom/server";
import {
  childrenOf,
  isRecord,
  populated,
  renderRichTextNode,
  RichText,
  SafeLink,
  text,
} from "@/components/blocks/section-presentation";

describe("section-presentation pure helpers", () => {
  it("type guards and record helpers behave correctly", () => {
    expect(isRecord({ foo: "bar" })).toBe(true);
    expect(isRecord(null)).toBe(false);
    expect(isRecord(undefined)).toBe(false);
    expect(isRecord([1, 2, 3])).toBe(false);
    expect(isRecord("string")).toBe(false);

    expect(text("hello")).toBe("hello");
    expect(text(123)).toBe("");
    expect(text(null)).toBe("");

    expect(childrenOf({ children: ["a", "b"] })).toEqual(["a", "b"]);
    expect(childrenOf({ children: "invalid" })).toEqual([]);
    expect(childrenOf(null)).toEqual([]);
  });

  it("populated extracts object documents and returns null for primitives/null", () => {
    expect(populated({ id: 1, name: "test" })).toEqual({ id: 1, name: "test" });
    expect(populated(42)).toBeNull();
    expect(populated(null)).toBeNull();
    expect(populated(undefined)).toBeNull();
  });

  it("SafeLink validates URLs and handles target/rel attributes", () => {
    const internal = renderToStaticMarkup(<SafeLink href="/about" label="About us" />);
    expect(internal).toContain('href="/about"');
    expect(internal).toContain("About us");

    const external = renderToStaticMarkup(<SafeLink href="https://example.com" label="External" />);
    expect(external).toContain('href="https://example.com"');
    expect(external).toContain('target="_blank"');
    expect(external).toContain('rel="noopener noreferrer"');

    // Unsafe protocol rejected
    expect(SafeLink({ href: "javascript:alert(1)", label: "Bad" })).toBeNull();
  });

  it("RichText and renderRichTextNode render formatting, headings, and lists", () => {
    const sampleDoc = {
      root: {
        children: [
          {
            type: "heading",
            tag: "h3",
            children: [{ type: "text", text: "Section Heading", format: 0 }],
          },
          {
            type: "paragraph",
            children: [
              { type: "text", text: "Bold Text", format: 1 },
              { type: "text", text: " and ", format: 0 },
              { type: "text", text: "Italic Text", format: 2 },
            ],
          },
          {
            type: "list",
            listType: "bullet",
            children: [
              {
                type: "listitem",
                children: [{ type: "text", text: "Bullet 1", format: 0 }],
              },
            ],
          },
          {
            type: "link",
            fields: { url: "https://example.com" },
            children: [{ type: "text", text: "Example Link", format: 0 }],
          },
        ],
      },
    };

    const rendered = renderToStaticMarkup(<RichText value={sampleDoc} />);
    expect(rendered).toContain("<h3");
    expect(rendered).toContain("Section Heading");
    expect(rendered).toContain("<strong>Bold Text</strong>");
    expect(rendered).toContain("<em>Italic Text</em>");
    expect(rendered).toContain("<ul");
    expect(rendered).toContain("<li");
    expect(rendered).toContain("Bullet 1");
    expect(rendered).toContain('href="https://example.com"');
    expect(rendered).toContain("Example Link");
  });
});
