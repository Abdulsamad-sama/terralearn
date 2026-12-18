import { CloserSection } from "@/components/pages/home/closer-section";
import { FaqSection } from "@/components/pages/home/faq-section";
import { HeroSection } from "@/components/pages/home/hero-section";
import type { HomeContent } from "@/components/pages/home/home-content";
import { WhatWeOfferSection } from "@/components/pages/home/what-we-offer-section";
import { WordTicker } from "@/components/pages/home/word-ticker";
import type { Faq } from "@/payload-types";

/**
 * HOMEPAGE (Figma design, Dec 2026) — sections in page order. The words,
 * images and style choices come from /admin → Home. The site-wide header
 * and footer are added around this by the public layout
 * (components/pages/site-wide).
 */
export function HomePage({ content, faqs }: { content: HomeContent; faqs: Faq[] }) {
  return (
    <div className="bg-white font-rounded text-tl-ink">
      <HeroSection hero={content.hero} />
      <WordTicker ticker={content.ticker} />
      <WhatWeOfferSection offer={content.offer} />
      <FaqSection faq={content.faq} items={faqs} />
      <CloserSection closer={content.closer} />
    </div>
  );
}
