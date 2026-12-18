import Link from "next/link";
import { cn } from "@/lib/cn";
import { homeCloser, steamBlocks } from "@/components/pages/home/home-content";
import { tactileButton } from "@/components/pages/site-wide/button-styles";

const BLOCK_TONES: Record<(typeof steamBlocks)[number]["tone"], string> = {
  sea: "bg-tl-sea text-white",
  blue: "bg-tl-blue text-white",
  rust: "bg-tl-rust text-white",
  orange: "bg-tl-orange text-white",
  beige: "bg-tl-beige text-tl-ink",
};

/** HOMEPAGE › 5. Closing call to action — S T E A M blocks, heading, two buttons. */
export function CloserSection() {
  return (
    <section aria-labelledby="home-closer-title" className="bg-white pt-12 pb-24 text-center">
      <div className="mx-auto max-w-2xl px-6">
        <ul aria-label="STEAM subjects" className="flex justify-center gap-3">
          {steamBlocks.map((block, index) => (
            <li
              key={block.letter}
              title={block.subject}
              style={{ animationDelay: `${index * 0.3}s` }}
              className={cn(
                "grid size-11 animate-tl-bob place-items-center rounded-xl font-rounded text-lg font-black shadow-tl-press-stone",
                BLOCK_TONES[block.tone],
              )}
            >
              <span aria-hidden="true">{block.letter}</span>
              <span className="sr-only">{block.subject}</span>
            </li>
          ))}
        </ul>

        <h2 id="home-closer-title" className="mt-8 text-tl-heading text-tl-ink">
          {homeCloser.heading}
        </h2>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href={homeCloser.primaryCta.href} className={tactileButton({ tone: "primary" })}>
            {homeCloser.primaryCta.label}
          </Link>
          <Link href={homeCloser.secondaryCta.href} className={tactileButton({ tone: "secondary" })}>
            {homeCloser.secondaryCta.label}
          </Link>
        </div>
      </div>
    </section>
  );
}
