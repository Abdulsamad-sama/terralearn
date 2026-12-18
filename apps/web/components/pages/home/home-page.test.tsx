import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/waitlist-form", () => ({ WaitlistForm: () => null }));
vi.mock("@/components/inquiry-form", () => ({ InquiryForm: () => null }));
vi.mock("@/components/newsletter-form", () => ({ NewsletterForm: () => null }));
vi.mock("@/components/admin/video-player", () => ({ VideoPlayer: () => null }));

import { renderToStaticMarkup } from "react-dom/server";
import { HomePage } from "@/components/pages/home/home-page";
import { DEFAULT_HOME, type HomeContent } from "@/components/pages/home/home-content";
import { findLeafLetter } from "@/components/pages/home/hero-section";
import { HomeIllustration } from "@/components/pages/home/home-illustration";
import type { Faq } from "@/payload-types";
import { DESIGN_STYLE } from "@/components/pages/site-wide/text-style";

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

const homeHero = DEFAULT_HOME.hero;
const homeOffer = DEFAULT_HOME.offer;
const homeTickerWords = DEFAULT_HOME.ticker.words;
const page = (faqs: Faq[] = [], content: HomeContent = DEFAULT_HOME) =>
  renderToStaticMarkup(<HomePage content={content} faqs={faqs} />);

describe("HomePage (Figma design)", () => {
  it("renders the hero, ticker, offer features and closer in order", () => {
    const html = page();
    const order = [
      "Learning that goes",
      homeTickerWords[0] ?? "",
      homeOffer.heading,
      "Ready to take learning beyond the classroom?",
    ].map((text) => html.indexOf(text));
    expect(order.every((index) => index >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    for (const feature of homeOffer.features) expect(html).toContain(feature.title);
  });

  it("shows every illustration with alt text, and no placeholders", () => {
    const html = page();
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
    expect(html).toContain(homeHero.image.figmaLayer ?? "");
  });

  it("hides the FAQ section when no FAQ is published", () => {
    const html = page();
    expect(html).not.toContain("Frequently asked questions");
  });

  it("shows CMS FAQs with only the first one open", () => {
    const html = page([faq(1, "Who is TerraLearn designed for?", "Children."), faq(2, "How do subscriptions work?", "Monthly.")]);
    expect(html).toContain("Frequently asked questions");
    expect(html).toContain("Who is TerraLearn designed for?");
    expect(html.match(/<details[^>]*\sopen=""/g)).toHaveLength(1);
    expect(html.match(/<details[^>]*name="home-faq"/g)).toHaveLength(2);
  });

  it("links the FAQ section to the full FAQs page, and hides the button when emptied", () => {
    const items = [faq(1, "Who is TerraLearn designed for?", "Children.")];
    expect(page(items)).toMatch(/<a[^>]*href="\/faqs"[^>]*>See all FAQs<\/a>/);
    const noButton = { ...DEFAULT_HOME, faq: { ...DEFAULT_HOME.faq, allFaqsLink: null } };
    expect(page(items, noButton)).not.toContain("See all FAQs");
  });

  it("draws the leaf in place of the first o of the leaf word, and keeps the sentence for screen readers", () => {
    expect(findLeafLetter("Learning that goes beyond the classroom.", "beyond")).toBe(22);
    expect(findLeafLetter("Learning that goes beyond.", "nothing")).toBeNull();
    expect(findLeafLetter("Learning beyond.", null)).toBeNull();
    const html = page();
    expect(html).toContain("leaf-mark.webp");
    expect(html).toContain('<span class="sr-only">Learning that goes beyond the classroom.</span>');
    expect(html).toContain("bey<img");
  });

  it("applies style choices from the CMS and hides switched-off sections", () => {
    const content: HomeContent = {
      ...DEFAULT_HOME,
      hero: { ...DEFAULT_HOME.hero, leafWord: null, headlineStyle: { ...DESIGN_STYLE, font: "sora", size: "l", colour: "clay", weight: "black", italic: true } },
      ticker: { ...DEFAULT_HOME.ticker, show: false },
      offer: { ...DEFAULT_HOME.offer, show: false },
      closer: { ...DEFAULT_HOME.closer, secondaryButton: null },
    };
    const html = page([], content);
    expect(html).toMatch(/<h1[^>]*class="text-tl-hero text-tl-clay tl-font-sora tl-size-l tl-weight-900 italic"/);
    expect(html).not.toContain("leaf-mark.webp");
    expect(html).not.toContain("What children do with TerraLearn");
    expect(html).not.toContain(homeOffer.heading);
    expect(html).not.toContain("Book a demo");
  });
});
