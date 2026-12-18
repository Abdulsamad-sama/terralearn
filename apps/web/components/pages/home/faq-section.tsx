import Link from "next/link";
import { Minus, Plus } from "lucide-react";
import { RichText } from "@/components/blocks/section-presentation";
import type { HomeContent } from "@/components/pages/home/home-content";
import { styledText } from "@/components/pages/site-wide/text-style";
import { tactileButton } from "@/components/pages/site-wide/button-styles";
import type { Faq } from "@/payload-types";

/**
 * HOMEPAGE › 4. FAQs. Questions and answers come from /admin → FAQs
 * (those tagged "General"); the heading, the "See all FAQs" button (to the
 * full FAQs page) and the help line from /admin → Home.
 * Only one answer is open at a time; the first starts open, as in Figma.
 * Hidden when switched off, or when no FAQ is published.
 */
export function FaqSection({
  faq,
  items,
}: {
  faq: HomeContent["faq"];
  items: Faq[];
}) {
  if (!faq.show || items.length === 0) return null;

  return (
    <section
      id="faqs"
      aria-labelledby="home-faq-title"
      className="scroll-mt-24 bg-white py-20 lg:py-24"
    >
      <div className="mx-auto max-w-3xl px-6 md:px-10">
        <h2
          id="home-faq-title"
          className={`text-center ${styledText("text-tl-heading", "text-tl-ink", faq.headingStyle)}`}
        >
          {faq.heading}
        </h2>

        <div className="mt-12 border-t border-tl-line">
          {items.map((faq, index) => (
            <details
              key={faq.id}
              name="home-faq"
              open={index === 0}
              className="group border-b border-tl-line"
            >
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 font-rounded text-lg font-extrabold text-tl-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/40 tl-summary">
                {faq.question}
                <span
                  aria-hidden="true"
                  className="grid size-8 shrink-0 place-items-center rounded-lg bg-tl-cream text-tl-ink shadow-tl-press-cream transition-colors group-open:bg-tl-blue group-open:text-white group-open:shadow-tl-press-blue"
                >
                  <Plus className="size-4 group-open:hidden" strokeWidth={3} />
                  <Minus
                    className="hidden size-4 group-open:block"
                    strokeWidth={3}
                  />
                </span>
              </summary>
              <div className="tl-faq-answer pb-6 pr-14 font-rounded text-base leading-relaxed text-tl-ink-2">
                <RichText value={faq.answer} />
              </div>
            </details>
          ))}
        </div>

        {faq.allFaqsLink ? (
          <div className="mt-10 flex justify-center">
            <Link
              href={faq.allFaqsLink.href}
              className={tactileButton({ tone: "secondary" })}
            >
              {faq.allFaqsLink.label}
            </Link>
          </div>
        ) : null}

        {faq.helpBefore || faq.helpLink || faq.helpAfter ? (
          <p className="mt-10 text-center font-rounded text-base text-tl-ink-2">
            {faq.helpBefore}
            {faq.helpLink ? (
              <Link
                href={faq.helpLink.href}
                className="font-bold text-tl-blue-text underline underline-offset-4 hover:text-tl-blue-dark"
              >
                {faq.helpLink.label}
              </Link>
            ) : null}
            {faq.helpAfter}
          </p>
        ) : null}
      </div>
    </section>
  );
}
