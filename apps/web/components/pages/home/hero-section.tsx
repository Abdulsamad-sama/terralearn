import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { homeHero } from "@/components/pages/home/home-content";
import { HomeIllustration } from "@/components/pages/home/home-illustration";
import { pillButton } from "@/components/pages/site-wide/button-styles";

/** HOMEPAGE › 1. Hero — headline, two buttons, illustration and SDG Series card. */
export function HeroSection() {
  const { seriesCard } = homeHero;

  return (
    <section aria-labelledby="home-hero-title" className="bg-white">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 pt-12 pb-16 md:px-10 lg:grid-cols-2 lg:gap-8 lg:pt-20 lg:pb-24">
        <div className="max-w-2xl">
          <h1 id="home-hero-title" className="text-tl-hero text-tl-ink">
            {homeHero.titleBefore}
            <span className="relative inline-block">
              {homeHero.titleHighlight}
              <ScribbleUnderline />
            </span>
            {homeHero.titleAfter}
          </h1>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link href={homeHero.primaryCta.href} className={pillButton({ tone: "primary" })}>
              {homeHero.primaryCta.label}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link href={homeHero.secondaryCta.href} className={pillButton({ tone: "outline" })}>
              {homeHero.secondaryCta.label}
            </Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none lg:pr-44">
          <HomeIllustration
            image={homeHero.image}
            priority
            sizes="(min-width: 1024px) 445px, 80vw"
            className="mx-auto max-w-md"
          />

          <aside
            aria-label={seriesCard.title}
            className="absolute right-0 -bottom-10 w-44 animate-tl-bob rounded-2xl bg-white p-3 font-rounded shadow-tl-card lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2"
          >
            <p className="inline-flex items-center gap-1.5 rounded-full bg-tl-success-tint px-2 py-0.5 text-xs font-bold text-tl-success-text">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-tl-success-text" />
              {seriesCard.status}
            </p>
            <p className="mt-2 text-base font-bold text-tl-ink">{seriesCard.title}</p>
            <Link
              href={seriesCard.cta.href}
              className="mt-2 inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-full bg-tl-ink px-3 text-sm font-bold text-white transition hover:bg-tl-blue focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/40"
            >
              <Play aria-hidden="true" className="size-3 fill-current" />
              {seriesCard.cta.label}
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
}

/** The hand-drawn green line under "beyond". */
function ScribbleUnderline() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 250 22"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -bottom-1 left-0 h-3 w-full text-tl-green"
    >
      <path
        d="M3 15 C 50 7, 110 5, 160 9 S 230 16, 247 10"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}
