import { describe, expect, it, vi } from "vitest";
import { getPayload } from "payload";
import { getPricingContent, mapPricingGlobal } from "@/lib/repositories/pricing.repository";
import { DEFAULT_PRICING } from "@/components/pages/pricing/pricing-content";
import { editorValueFromText, plainText } from "@/components/pages/site-wide/styled-text-data";
import { ContentUnavailableError } from "@/lib/errors";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@/payload.config", () => ({ default: {} }));

type PricingDoc = Parameters<typeof mapPricingGlobal>[0];
const w = editorValueFromText;

const saved = (): PricingDoc =>
  ({
    id: 1,
    updatedAt: "2026-12-19T00:00:00.000Z",
    hero: {
      eyebrow: " ",
      title: w(""),
      titleStyle: { colour: "navy" },
      titleNote: ", for now",
      intro: w("Open to all."),
      audiences: [
        { label: " Families ", icon: "home" },
        { label: "  ", icon: "home" },
        { label: "Clubs", icon: "not-an-icon" },
      ],
    },
    plan: {
      label: "Included",
      price: "  ",
      priceNote: "",
      subline: "",
      features: [{ title: " Videos ", text: null }, { title: "", text: "dropped" }],
      buttonLabel: "Sign up",
      buttonUrl: "",
      footnote: null,
      showLeftPicture: false,
      leftPicture: null,
      showRightPicture: true,
      rightPicture: { url: "/api/media/file/me.webp", width: 200, height: 600, altText: "Me" },
    },
    notify: {
      show: true,
      stickerBig: "",
      stickerSmall: "off",
      badge: "",
      heading: w("Hear first"),
      headingStyle: {},
      text: w(""),
      placeholder: "",
      buttonLabel: "",
      successMessage: "Thanks!",
    },
    faqLine: { show: true, text: "Questions?", linkLabel: "FAQs", linkUrl: "/faqs" },
    seo: { metaTitle: "", metaDescription: "Custom" },
  }) as unknown as PricingDoc;

describe("Pricing page content", () => {
  it("shows the approved wording until the screen is first saved", () => {
    expect(mapPricingGlobal({ id: 1 } as unknown as PricingDoc)).toBe(DEFAULT_PRICING);
  });

  it("maps what was saved, hiding emptied words and falling back where the page needs words", () => {
    const content = mapPricingGlobal(saved());
    expect(content.hero.eyebrow).toBe("");
    expect(plainText(content.hero.title)).toBe(plainText(DEFAULT_PRICING.hero.title));
    expect(content.hero.titleStyle.colour).toBe("navy");
    expect(content.hero.audiences).toEqual([
      { label: "Families", icon: "home" },
      { label: "Clubs", icon: "home" },
    ]);
    expect(content.plan.price).toBe("Free");
    expect(content.plan.features).toEqual([{ title: "Videos", text: "" }]);
    expect(content.plan.button).toBeNull();
    expect(content.plan.leftPicture).toBeNull();
    expect(content.plan.rightPicture).toEqual({ src: "/api/media/file/me.webp", alt: "Me", width: 200, height: 600 });
    expect(content.notify.stickerBig).toBe("");
    expect(content.notify.placeholder).toBe(DEFAULT_PRICING.notify.placeholder);
    expect(content.notify.buttonLabel).toBe("Notify me");
    expect(content.notify.successMessage).toBe("Thanks!");
    expect(content.faqLine.link).toEqual({ label: "FAQs", url: "/faqs" });
    expect(content.seo).toEqual({ metaTitle: "Pricing", metaDescription: "Custom" });
  });

  it("throws ContentUnavailableError when the CMS cannot be read", async () => {
    vi.mocked(getPayload).mockRejectedValueOnce(new Error("db down"));
    await expect(getPricingContent()).rejects.toBeInstanceOf(ContentUnavailableError);
  });
});
