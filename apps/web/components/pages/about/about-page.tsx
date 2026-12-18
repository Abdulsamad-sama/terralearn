import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  aboutApproach,
  aboutCloser,
  aboutHero,
  aboutImages,
  aboutIntro,
  aboutMission,
  aboutVision,
  aboutWhy,
} from "@/components/pages/about/about-content";
import { steamBlocks, type HomeImage } from "@/components/pages/home/home-content";
import { HomeIllustration } from "@/components/pages/home/home-illustration";
import { tactileButton } from "@/components/pages/site-wide/button-styles";

/**
 * ABOUT US PAGE — version 2 (Dec 2026).
 * All white, black text in one centred column, pictures between sections.
 * Fonts follow the homepage: the big title uses the hero font; every
 * section title uses the blue "Animated learning series" style.
 * The site-wide header and footer are added around this by the layout.
 */
export function AboutPage() {
  return (
    <div className="bg-white font-rounded text-tl-ink">
      <AboutHero />
      <SteamTiles />
      <SectionPicture image={aboutImages.afterIntro} />
      <WhyWeExist />
      <OurApproach />
      <SectionPicture image={aboutImages.afterApproach} />
      <MissionAndVision />
      <AboutCloser />
    </div>
  );
}

/** Section titles: the homepage's "Animated learning series" style. */
const SECTION_TITLE = "text-tl-feature text-tl-blue-text";

/** ABOUT › 1. Title, quote and introduction. */
function AboutHero() {
  return (
    <section aria-labelledby="about-title" className="px-6 pt-16 pb-12 lg:pt-24">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-tl-eyebrow text-tl-ink-3">{aboutHero.eyebrow}</p>
        <h1 id="about-title" className="mt-5 text-tl-hero text-tl-ink">
          {aboutHero.titleBefore}
          <span className="relative inline-block">
            {aboutHero.titleHighlight}
            <ScribbleUnderline />
          </span>
          {aboutHero.titleAfter}
        </h1>
        <blockquote className="mx-auto mt-10 max-w-2xl text-xl leading-relaxed font-semibold text-tl-ink italic md:text-2xl md:leading-relaxed">
          “{aboutHero.quote}”
        </blockquote>
      </div>
      <p className="mx-auto mt-10 max-w-2xl text-tl-body text-tl-ink-2">
        {aboutIntro.before}
        <strong className="font-extrabold text-tl-ink">{aboutIntro.steam}</strong>
        {aboutIntro.after}
      </p>
    </section>
  );
}

const TILE_TONES: Record<(typeof steamBlocks)[number]["tone"], string> = {
  sea: "bg-tl-sea text-white",
  blue: "bg-tl-blue text-white",
  rust: "bg-tl-rust text-white",
  orange: "bg-tl-orange text-tl-ink",
  beige: "bg-tl-beige text-tl-ink",
};

/** ABOUT › 1b. The five STEAM subject tiles (3 on top, 2 below), from Figma. */
function SteamTiles() {
  return (
    <section aria-label="The STEAM subjects" className="px-6 py-10">
      <ul className="mx-auto flex max-w-4xl flex-wrap justify-center gap-4 md:gap-6">
        {steamBlocks.map((block) => (
          <li
            key={block.letter}
            className={`flex size-36 flex-col justify-between rounded-3xl border-b-8 border-black/15 p-5 transition-transform duration-200 ease-out hover:-translate-y-1 sm:size-44 md:size-64 md:p-7 ${TILE_TONES[block.tone]}`}
          >
            <span aria-hidden="true" className="font-rounded text-6xl leading-none font-black md:text-8xl">
              {block.letter}
            </span>
            <span className="font-rounded text-base font-extrabold md:text-xl">{block.subject}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A centred illustration between two sections. */
function SectionPicture({ image }: { image: HomeImage }) {
  return (
    <div className="flex justify-center px-6 py-10">
      <HomeIllustration
        image={image}
        sizes="320px"
        className="max-h-96 w-auto transition-transform duration-300 ease-out hover:-rotate-2 hover:scale-105"
      />
    </div>
  );
}

/** ABOUT › 2. Why we exist. */
function WhyWeExist() {
  return (
    <section aria-labelledby="about-why-title" className="px-6 py-14 lg:py-20">
      <div className="mx-auto max-w-2xl">
        <h2 id="about-why-title" className={`${SECTION_TITLE} text-center`}>
          {aboutWhy.heading}
        </h2>
        <div className="mt-8 space-y-6 text-tl-body text-tl-ink-2">
          {aboutWhy.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p>
            {aboutWhy.goldBefore}
            <strong className="font-black text-tl-ink">{aboutWhy.goldWord}</strong>
          </p>
          <p>{aboutWhy.closing}</p>
        </div>
      </div>
    </section>
  );
}

/** ABOUT › 3. The science behind our approach — four points, no boxes. */
function OurApproach() {
  return (
    <section aria-labelledby="about-approach-title" className="px-6 py-14 lg:py-20">
      <div className="mx-auto max-w-2xl">
        <h2 id="about-approach-title" className={`${SECTION_TITLE} text-center`}>
          {aboutApproach.heading}
        </h2>
        <p className="mt-6 text-tl-body text-tl-ink-2">{aboutApproach.intro}</p>

        <ol className="mt-12 space-y-10">
          {aboutApproach.pillars.map((pillar) => (
            <li key={pillar.title}>
              <h3 className="font-rounded text-2xl leading-tight font-black text-tl-ink">{pillar.title}</h3>
              <p className="mt-3 text-tl-body text-tl-ink-2">
                {pillar.before}
                <a
                  href={pillar.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-tl-blue-text underline decoration-2 underline-offset-4 hover:text-tl-blue-dark focus-visible:rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/40"
                >
                  {pillar.linkText}
                  <ArrowUpRight aria-hidden="true" className="ml-0.5 inline size-4 align-text-top" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                {pillar.after}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** ABOUT › 4. Our mission and our vision, side by side. */
function MissionAndVision() {
  return (
    <section aria-label="Our mission and vision" className="px-6 py-14 lg:py-20">
      <div className="mx-auto grid max-w-5xl gap-14 text-center md:grid-cols-2 md:gap-16">
        {[aboutMission, aboutVision].map((item) => (
          <article key={item.label}>
            <h2 className={SECTION_TITLE}>{item.label}</h2>
            <p className="mt-6 text-tl-body text-tl-ink">{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

const BLOCK_TONES: Record<(typeof steamBlocks)[number]["tone"], string> = {
  sea: "bg-tl-sea text-white",
  blue: "bg-tl-blue text-white",
  rust: "bg-tl-rust text-white",
  orange: "bg-tl-orange text-white",
  beige: "bg-tl-beige text-tl-ink",
};

/** ABOUT › 5. Closing, in the same style as the homepage's closing section. */
function AboutCloser() {
  return (
    <section aria-labelledby="about-closer-title" className="px-6 pt-14 pb-24 text-center lg:pt-20">
      <div className="mx-auto max-w-2xl">
        <ul aria-label="STEAM subjects" className="flex justify-center gap-3">
          {steamBlocks.map((block, index) => (
            <li
              key={block.letter}
              title={block.subject}
              style={{ animationDelay: `${index * 0.3}s` }}
              className={cn(
                "grid size-11 animate-tl-bob place-items-center rounded-xl font-rounded text-lg font-black shadow-tl-press-stone motion-reduce:animate-none",
                BLOCK_TONES[block.tone],
              )}
            >
              <span aria-hidden="true">{block.letter}</span>
              <span className="sr-only">{block.subject}</span>
            </li>
          ))}
        </ul>
        <h2 id="about-closer-title" className={`${SECTION_TITLE} mt-8`}>
          {aboutCloser.heading}
        </h2>
        <p className="mt-6 text-tl-body text-tl-ink-2">{aboutCloser.body}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link href={aboutCloser.primaryCta.href} className={tactileButton({ tone: "primary" })}>
            {aboutCloser.primaryCta.label}
          </Link>
          <Link href={aboutCloser.secondaryCta.href} className={tactileButton({ tone: "secondary" })}>
            {aboutCloser.secondaryCta.label}
          </Link>
        </div>
      </div>
    </section>
  );
}

/** The hand-drawn green line under the highlighted word (as on the homepage). */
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
