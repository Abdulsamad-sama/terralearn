import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { PricingPage } from "@/components/pages/pricing/pricing-page";
import { DEFAULT_PRICING, type PricingContent } from "@/components/pages/pricing/pricing-content";

vi.mock("@/actions/conversion", () => ({ joinWaitlistSimple: vi.fn() }));

const html = (content: PricingContent = DEFAULT_PRICING) => renderToStaticMarkup(<PricingPage content={content} />);

describe("Pricing page", () => {
  it("shows the title with its small “, for now”, the ticked list and the email box, in that order", () => {
    const page = html();
    expect(page.match(/<h1/g)).toHaveLength(1);
    expect(page).toContain("Families, schools and organisations get full access at no cost");
    expect(page).toMatch(/class="tl-title-note[^"]*">, for now</);
    for (const item of ["Access to all videos", "Access to practice", "Access to interactive activities", "Access to learning insights"]) {
      expect(page).toContain(item);
    }
    expect(page.match(/shadow-tl-press-sea/g)).toHaveLength(4);
    expect(page).toContain("25%");
    expect(page).toContain('type="email"');
    expect(page).toContain("Notify me");
    // The offer comes before the request for an email.
    expect(page.indexOf("Access to all videos")).toBeLessThan(page.indexOf('type="email"'));
    expect(page).toContain('href="/faqs"');
  });

  it("leaves out the removed lines", () => {
    const page = html();
    expect(page).not.toContain("Paid plans will come later");
    expect(page).not.toContain("No card needed");
    expect(page).not.toContain("No spam");
  });

  it("uses Cabinet Grotesk (text-tl-hero / text-tl-section) for the headings", () => {
    const page = html();
    expect(page).toMatch(/<h1 id="pricing-title" class="[^"]*text-tl-hero/);
    expect(page).toMatch(/<h2 id="notify-title" class="[^"]*text-tl-section/);
  });

  it("hides what is switched off or emptied in /admin", () => {
    const page = html({
      ...DEFAULT_PRICING,
      hero: { ...DEFAULT_PRICING.hero, eyebrow: "", titleNote: "", audiences: [] },
      plan: { ...DEFAULT_PRICING.plan, button: null, footnote: "", leftPicture: null, rightPicture: null },
      notify: { ...DEFAULT_PRICING.notify, show: false },
      faqLine: { ...DEFAULT_PRICING.faqLine, show: false },
    });
    expect(page).not.toContain("tl-title-note");
    expect(page).not.toContain("Who it");
    expect(page).not.toContain("Start exploring");
    expect(page).not.toContain("<img");
    expect(page).not.toContain('type="email"');
    expect(page).not.toContain('href="/faqs"');
  });
});
