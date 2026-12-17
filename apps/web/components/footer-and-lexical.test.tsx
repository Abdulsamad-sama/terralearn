import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

vi.mock("next/image", () => ({
  default: ({ alt, src, ...props }: { alt: string; src: string }) => (
    <img alt={alt} src={src} {...props} />
  ),
}));

vi.mock("@/components/newsletter-form", () => ({
  NewsletterForm: ({ buttonLabel }: { buttonLabel?: string }) => (
    <form data-testid="newsletter-form">
      <button type="submit">{buttonLabel ?? "Subscribe"}</button>
    </form>
  ),
}));

import Footer from "./Footer";
import { derivePlainTextSections, extractPlainTextFromLexical } from "./payload/blocks/inline-lexical";

describe("Footer global rendering", () => {
  it("renders Footer global tagline, columns, legal links, {year} copyright, newsletter toggle, staff login, and fixed Ayo peek", () => {
    const html = renderToStaticMarkup(
      <Footer
        settings={{
          siteName: "TerraLearn",
          supportEmail: "hello@terralearn.org",
          footerText: null,
          logoUrl: null,
          socialLinks: [],
        }}
        footer={{
          tagline: "Custom footer tagline.",
          columns: [
            { heading: "Learn", links: [{ label: "Courses", url: "/courses" }] },
            { heading: "About", links: [{ label: "Approach", url: "/about" }] },
          ],
          legalLinks: [{ label: "Privacy", url: "/privacy" }],
          copyrightText: "© {year} TerraLearn Custom",
          newsletter: {
            enabled: true,
            heading: "Get updates",
            description: "Monthly stories.",
            buttonLabel: "Join us",
          },
          showStaffLogin: false,
        }}
      />,
    );

    const currentYear = String(new Date().getFullYear());
    expect(html).toContain("Custom footer tagline.");
    expect(html).toContain("Learn");
    expect(html).toContain("/courses");
    expect(html).toContain("Privacy");
    expect(html).toContain(`© ${currentYear} TerraLearn Custom`);
    expect(html).toContain("Get updates");
    expect(html).toContain("Monthly stories.");
    expect(html).toContain("Join us");
    expect(html).not.toContain("/login");
    expect(html).toContain("/mascots/ayo.png");
  });
});

describe("Inline Lexical plain-text derivation", () => {
  it("extracts plain text from Lexical JSON and derives plain fields in beforeValidate", () => {
    const rich = {
      root: {
        type: "root",
        children: [
          {
            type: "paragraph",
            children: [
              { type: "text", text: "Big ideas. ", format: 0 },
              { type: "text", text: "Real discovery.", format: 2, $: { preset: "accentWords" } },
            ],
          },
        ],
      },
    };

    expect(extractPlainTextFromLexical(rich)).toBe("Big ideas. Real discovery.");

    const derived = derivePlainTextSections([
      {
        blockType: "hero",
        headingRich: rich,
        subheadingRich: rich,
        noteRich: rich,
      },
      {
        blockType: "pricingCards",
        headingRich: rich,
        cards: [{ titleRich: rich, descriptionRich: rich }],
      },
    ]) as Array<Record<string, unknown>>;

    expect(derived[0]?.heading).toBe("Big ideas. Real discovery.");
    expect(derived[0]?.subheading).toBe("Big ideas. Real discovery.");
    expect(derived[0]?.note).toBe("Big ideas. Real discovery.");
    const cards = derived[1]?.cards as Array<Record<string, unknown>>;
    expect(cards[0]?.title).toBe("Big ideas. Real discovery.");
    expect(cards[0]?.description).toBe("Big ideas. Real discovery.");
  });
});

