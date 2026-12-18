import { Fragment } from "react";
import { cn } from "@/lib/cn";
import { homeTickerWords } from "@/components/pages/home/home-content";

const SQUARE_TONES = ["bg-tl-sea", "bg-tl-blue", "bg-tl-rust", "bg-tl-orange", "bg-tl-beige"] as const;

/**
 * HOMEPAGE › 2. Moving word strip — "Watch · Explore · Apply · …".
 * The list is drawn twice so the loop is seamless; the copy is hidden from
 * screen readers. Motion stops for visitors who ask for reduced motion.
 */
export function WordTicker() {
  return (
    <section aria-label="What children do with TerraLearn" className="overflow-hidden border-y border-tl-line bg-white py-6">
      <p className="sr-only">{homeTickerWords.join(", ")}</p>
      <div aria-hidden="true" className="flex w-max animate-tl-marquee motion-reduce:animate-none">
        <TickerRow />
        <TickerRow />
      </div>
    </section>
  );
}

function TickerRow() {
  return (
    <div className="flex shrink-0 items-center gap-10 pr-10">
      {homeTickerWords.map((word, index) => (
        <Fragment key={word}>
          <span className={`text-tl-ticker whitespace-nowrap ${index % 2 === 0 ? "text-tl-ink" : "text-tl-faded-word"}`}>
            {word}
          </span>
          <span className={cn("size-5 shrink-0 rotate-12 rounded-md", SQUARE_TONES[index % SQUARE_TONES.length])} />
        </Fragment>
      ))}
    </div>
  );
}
