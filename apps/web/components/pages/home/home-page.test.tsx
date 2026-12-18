import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/waitlist-form", () => ({ WaitlistForm: () => null }));
vi.mock("@/components/inquiry-form", () => ({ InquiryForm: () => null }));
vi.mock("@/components/newsletter-form", () => ({ NewsletterForm: () => null }));
vi.mock("@/components/admin/video-player", () => ({ VideoPlayer: () => null }));

import { renderToStaticMarkup } from "react-dom/server";
import { HomePage } from "@/components/pages/home/home-page";
import { homeHero, homeOffer, homeTickerWords } from "@/components/pages/home/home-content";
import { HomeIllustration } from "@/components/pages/home/home-illustration";
import type { Faq } from "@/payload-types";

function faq(id: number, question: string, answer: string): Faq {
  return {
    id,
    question,
    answer: {
      root: {
        type: "root",
        version: 1,
        direction: null,
        format: "",
        indent: 0,
        children: [{ type: "paragraph", version: 1, children: [{ type: "text", version: 1, text: answer }] }],
      },
    },
    placement: ["general"],
    sortOrder: id,
    updatedAt: "2026-12-18T00:00:00.000Z",
    createdAt: "2026-12-18T00:00:00.000Z",
    _status: "published",
  };
}

describe("HomePage (Figma design)", () => {
  it("renders the hero, ticker, offer features and closer in order", () => {
    const html = renderToStaticMarkup(<HomePage faqs={[]} />);
    const order = [
      "Learning that goes",
      homeTickerWords[0],
      homeOffer.heading,
      "Ready to take learning beyond the classroom?",
    ].map((text) => html.indexOf(text));
    expect(order.every((index) => index >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    for (const feature of homeOffer.features) expect(html).toContain(feature.title);
  });

  it("shows every illustration with alt text, and no placeholders", () => {
    const html = renderToStaticMarkup(<HomePage faqs={[]} />);
    expect(html).not.toContain("Image placeholder");
    for (const image of [homeHero.image, ...homeOffer.features.map((feature) => feature.image)]) {
      expect(image.src).not.toBeNull();
      expect(html).toContain(`alt="${image.alt.replace(/'/g, "&#x27;")}"`);
    }
  });

  it("labels an illustration that has no image yet as a placeholder", () => {
    const html = renderToStaticMarkup(
      <HomeIllustration image={{ ...homeHero.image, src: null }} sizes="100vw" />,
    );
    expect(html).toContain("Image placeholder");
    expect(html).toContain(homeHero.image.figmaLayer);
  });

  it("hides the FAQ section when no FAQ is published", () => {
    const html = renderToStaticMarkup(<HomePage faqs={[]} />);
    expect(html).not.toContain("Frequently asked questions");
  });

  it("shows CMS FAQs with only the first one open", () => {
    const html = renderToStaticMarkup(
      <HomePage faqs={[faq(1, "Who is TerraLearn designed for?", "Children."), faq(2, "How do subscriptions work?", "Monthly.")]} />,
    );
    expect(html).toContain("Frequently asked questions");
    expect(html).toContain("Who is TerraLearn designed for?");
    expect(html.match(/<details[^>]*\sopen=""/g)).toHaveLength(1);
    expect(html.match(/<details[^>]*name="home-faq"/g)).toHaveLength(2);
  });
});
