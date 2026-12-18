import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import type { HomeContent } from "@/components/pages/home/home-content";
import { HomeIllustration } from "@/components/pages/home/home-illustration";
import { pillButton } from "@/components/pages/site-wide/button-styles";
import { styledText } from "@/components/pages/site-wide/text-style";

type Hero = HomeContent["hero"];

/** HOMEPAGE › 1. Hero — headline, two buttons, illustration and SDG Series card. */
export function HeroSection({ hero }: { hero: Hero }) {
  return (
    <section aria-labelledby="home-hero-title" className="bg-white">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 pt-12 pb-16 md:px-10 lg:grid-cols-2 lg:gap-8 lg:pt-20 lg:pb-24">
        <div className="max-w-2xl">
          <h1 id="home-hero-title" className={styledText("text-tl-hero", "text-tl-ink", hero.headlineStyle)}>
            <Headline text={hero.headline} leafWord={hero.leafWord} />
          </h1>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link href={hero.primaryButton.href} className={pillButton({ tone: "primary" })}>
              {hero.primaryButton.label}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            {hero.secondaryButton ? (
              <Link href={hero.secondaryButton.href} className={pillButton({ tone: "outline" })}>
                {hero.secondaryButton.label}
              </Link>
            ) : null}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none lg:pr-44">
          <HomeIllustration
            image={hero.image}
            priority
            sizes="(min-width: 1024px) 445px, 80vw"
            className="mx-auto max-w-md"
          />
          {hero.seriesCard ? <SeriesCard card={hero.seriesCard} /> : null}
        </div>
      </div>
    </section>
  );
}

function SeriesCard({ card }: { card: NonNullable<Hero["seriesCard"]> }) {
  return (
    <aside
      aria-label={card.title}
      className="absolute right-0 -bottom-10 w-44 animate-tl-bob rounded-2xl bg-white p-3 font-rounded shadow-tl-card lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2"
    >
      <p className="inline-flex items-center gap-1.5 rounded-full bg-tl-success-tint px-2 py-0.5 text-xs font-bold text-tl-success-text">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-tl-success-text" />
        {card.status}
      </p>
      <p className="mt-2 text-base font-bold text-tl-ink">{card.title}</p>
      <Link
        href={card.button.href}
        className="mt-2 inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-full bg-tl-ink px-3 text-sm font-bold text-white transition hover:bg-tl-blue focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/40"
      >
        <Play aria-hidden="true" className="size-3 fill-current" />
        {card.button.label}
      </Link>
    </aside>
  );
}

/** Where the leaf goes: the first "o" of the chosen word, or null if it can't be placed. */
export function findLeafLetter(text: string, leafWord: string | null): number | null {
  if (!leafWord) return null;
  const wordAt = text.indexOf(leafWord);
  if (wordAt < 0) return null;
  const letterAt = leafWord.toLowerCase().indexOf("o");
  return letterAt < 0 ? null : wordAt + letterAt;
}

/**
 * The headline, with the first "o" of the leaf word drawn as the
 * TerraLearn leaf. Screen readers get the plain sentence.
 */
function Headline({ text, leafWord }: { text: string; leafWord: string | null }) {
  const at = findLeafLetter(text, leafWord);
  if (at === null) return <>{text}</>;

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.slice(0, at)}
        <Image
          src="/pages/home/leaf-mark.webp"
          alt=""
          width={360}
          height={210}
          sizes="96px"
          priority
          className="tl-leaf-letter"
        />
        {text.slice(at + 1)}
      </span>
    </>
  );
}
