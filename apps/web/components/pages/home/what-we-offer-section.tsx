import { cn } from "@/lib/cn";
import type { HomeContent } from "@/components/pages/home/home-content";
import { HomeIllustration } from "@/components/pages/home/home-illustration";
import { styledText } from "@/components/pages/site-wide/text-style";

/**
 * HOMEPAGE › 3. What we offer — features with alternating picture and
 * text sides (picture left, then right, then left), as in Figma.
 */
export function WhatWeOfferSection({ offer }: { offer: HomeContent["offer"] }) {
  if (!offer.show) return null;

  return (
    <section id="what-we-offer" aria-labelledby="home-offer-title" className="scroll-mt-24 bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        <header className="mx-auto max-w-4xl text-center">
          {offer.eyebrow ? <p className="text-tl-eyebrow text-tl-ink-3">{offer.eyebrow}</p> : null}
          <h2 id="home-offer-title" className={`mt-4 ${styledText("text-tl-section", "text-tl-ink", offer.headingStyle)}`}>
            {offer.heading}
          </h2>
        </header>

        <ol className="mt-16 space-y-20 lg:mt-20 lg:space-y-24">
          {offer.features.map((feature, index) => {
            const pictureOnRight = index % 2 === 1;
            return (
              <li key={`${feature.title}-${index}`} className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
                <div className={cn("mx-auto w-full max-w-xs md:max-w-sm", pictureOnRight && "md:order-2")}>
                  <HomeIllustration
                    image={feature.image}
                    sizes="(min-width: 768px) 384px, 320px"
                    className="mx-auto max-h-96 w-auto transition-transform duration-300 ease-out hover:-rotate-2 hover:scale-105 md:max-h-120"
                  />
                </div>
                <div className={cn("max-w-lg", pictureOnRight && "md:order-1")}>
                  <h3 className={styledText("text-tl-feature", "text-tl-blue-text", offer.featureTitleStyle)}>{feature.title}</h3>
                  <p className="mt-4 text-tl-body text-tl-ink-2">{feature.body}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
