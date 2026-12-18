import Link from "next/link";
import { ArrowUpRight, Quote } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  aboutApproach,
  aboutCloser,
  aboutHero,
  aboutIntro,
  aboutMission,
  aboutVision,
  aboutWhy,
  type ApproachTone,
} from "@/components/pages/about/about-content";
import { steamBlocks } from "@/components/pages/home/home-content";
import { tactileButton } from "@/components/pages/site-wide/button-styles";

/**
 * ABOUT US PAGE — sections in page order, in the same style as the
 * Figma homepage (white page, cream and clay accents, blue for emphasis).
 * The site-wide header and footer are added around this by the layout.
 */
export function AboutPage() {
  return (
    <div className="bg-white font-rounded text-tl-ink">
      <AboutHero />
      <WhyWeExist />
      <OurApproach />
      <MissionAndVision />
      <AboutCloser />
    </div>
  );
}

const STEAM_TONES: Record<(typeof steamBlocks)[number]["tone"], string> = {
  sea: "bg-tl-sea text-white",
  blue: "bg-tl-blue text-white",
  rust: "bg-tl-rust text-white",
  orange: "bg-tl-orange text-white",
  beige: "bg-tl-beige text-tl-ink",
};

const PILLAR_TONES: Record<ApproachTone, string> = {
  sea: "bg-tl-sea",
  blue: "bg-tl-blue",
  rust: "bg-tl-rust",
  orange: "bg-tl-orange",
};

function SteamBlocks({ size }: { size: "sm" | "lg" }) {
  return (
    <ul aria-label="STEAM subjects" className="flex gap-2.5">
      {steamBlocks.map((block, index) => (
        <li
          key={block.letter}
          title={block.subject}
          style={{ animationDelay: `${index * 0.3}s` }}
          className={cn(
            "grid animate-tl-bob place-items-center rounded-xl font-rounded font-black shadow-tl-press-stone motion-reduce:animate-none",
            size === "lg" ? "size-11 text-lg" : "size-9 text-base",
            STEAM_TONES[block.tone],
          )}
        >
          <span aria-hidden="true">{block.letter}</span>
          <span className="sr-only">{block.subject}</span>
        </li>
      ))}
    </ul>
  );
}

/** ABOUT › 1. Hero — title, introduction and the quote card. */
function AboutHero() {
  return (
    <section aria-labelledby="about-title" className="bg-white">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 pt-12 pb-20 md:px-10 lg:grid-cols-12 lg:gap-10 lg:pt-20 lg:pb-28">
        <div className="lg:col-span-7">
          <p className="inline-flex rounded-full bg-tl-cream px-4 py-1.5 text-tl-eyebrow text-tl-clay">
            {aboutHero.eyebrow}
          </p>
          <h1 id="about-title" className="mt-6 max-w-2xl text-tl-hero text-tl-ink">
            {aboutHero.titleBefore}
            <span className="relative inline-block">
              {aboutHero.titleHighlight}
              <ScribbleUnderline />
            </span>
            {aboutHero.titleAfter}
          </h1>
          <p className="mt-8 max-w-xl text-tl-body text-tl-ink-2">
            {aboutIntro.before}
            <strong className="font-extrabold text-tl-ink">{aboutIntro.steam}</strong>
            {aboutIntro.after}
          </p>
        </div>

        <figure className="relative mx-auto w-full max-w-md -rotate-1 rounded-3xl bg-tl-cream p-8 shadow-tl-press-cream md:p-10 lg:col-span-5 lg:max-w-none">
          <Quote aria-hidden="true" className="size-10 fill-tl-clay text-tl-clay" />
          <blockquote className="mt-5 text-2xl leading-snug font-extrabold text-tl-ink md:text-3xl md:leading-snug">
            {aboutHero.quote}
          </blockquote>
          <div className="mt-8 flex justify-end">
            <SteamBlocks size="sm" />
          </div>
        </figure>
      </div>
    </section>
  );
}

/** ABOUT › 2. Why we exist — the problem, with "Gold." highlighted. */
function WhyWeExist() {
  return (
    <section aria-labelledby="about-why-title" className="bg-white pb-20 lg:pb-28">
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        <div className="grid gap-10 rounded-3xl border-2 border-tl-line bg-white p-8 md:p-12 lg:grid-cols-5 lg:gap-16 lg:p-16">
          <div className="lg:col-span-2">
            <h2 id="about-why-title" className="text-tl-section text-tl-ink">
              {aboutWhy.heading}
            </h2>
            <div aria-hidden="true" className="mt-8 hidden items-end gap-2 lg:flex">
              <span className="h-10 w-4 rounded-md bg-tl-stone" />
              <span className="h-16 w-4 rounded-md bg-tl-cream-dark" />
              <span className="h-24 w-4 rounded-md bg-tl-clay" />
              <span className="h-32 w-4 rounded-md bg-tl-blue" />
            </div>
          </div>
          <div className="space-y-6 text-tl-body text-tl-ink-2 lg:col-span-3">
            {aboutWhy.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <p>
              {aboutWhy.goldBefore}
              <strong className="rounded-md bg-tl-beige px-1.5 font-black text-tl-ink">{aboutWhy.goldWord}</strong>
            </p>
            <p className="border-l-4 border-tl-blue pl-5 font-bold text-tl-blue-text">{aboutWhy.closing}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** ABOUT › 3. The science behind our approach — four research-backed cards. */
function OurApproach() {
  return (
    <section aria-labelledby="about-approach-title" className="bg-tl-cream py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        <header className="mx-auto max-w-3xl text-center">
          <h2 id="about-approach-title" className="text-tl-section text-tl-ink">
            {aboutApproach.heading}
          </h2>
          <p className="mt-5 text-tl-body text-tl-ink-2">{aboutApproach.intro}</p>
        </header>

        <ol className="mt-14 grid gap-6 md:grid-cols-2">
          {aboutApproach.pillars.map((pillar) => (
            <li
              key={pillar.title}
              className="flex flex-col rounded-3xl bg-white p-8 shadow-tl-press-cream transition-transform duration-200 ease-out hover:-translate-y-1 md:p-10"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-12 place-items-center rounded-xl text-base font-black text-white shadow-tl-press-stone",
                  PILLAR_TONES[pillar.tone],
                )}
              >
                {pillar.number}
              </span>
              <h3 className="mt-6 font-rounded text-2xl leading-tight font-black text-tl-ink">{pillar.title}</h3>
              <p className="mt-3 text-lg leading-relaxed text-tl-ink-2">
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

/** ABOUT › 4. Mission (blue card) and vision (cream card). */
function MissionAndVision() {
  return (
    <section aria-label="Our mission and vision" className="bg-white py-20 lg:py-28">
      <div className="mx-auto grid max-w-6xl gap-6 px-6 md:grid-cols-2 md:px-10">
        <article className="rounded-3xl bg-tl-blue p-8 text-white shadow-tl-press-blue md:p-12">
          <h2 className="text-tl-eyebrow text-tl-blue-tint">{aboutMission.label}</h2>
          <p className="mt-5 text-2xl leading-snug font-extrabold md:text-3xl md:leading-snug">{aboutMission.text}</p>
        </article>
        <article className="rounded-3xl bg-tl-cream p-8 text-tl-ink shadow-tl-press-cream md:p-12">
          <h2 className="text-tl-eyebrow text-tl-clay">{aboutVision.label}</h2>
          <p className="mt-5 text-2xl leading-snug font-extrabold md:text-3xl md:leading-snug">{aboutVision.text}</p>
        </article>
      </div>
    </section>
  );
}

/** ABOUT › 5. Closing — who we support, and two buttons. */
function AboutCloser() {
  return (
    <section aria-labelledby="about-closer-title" className="bg-white pt-4 pb-24 text-center">
      <div className="mx-auto max-w-3xl px-6">
        <div className="flex justify-center">
          <SteamBlocks size="lg" />
        </div>
        <h2 id="about-closer-title" className="mt-8 text-tl-heading text-tl-ink">
          {aboutCloser.heading}
        </h2>
        <p className="mt-5 text-tl-body text-tl-ink-2">{aboutCloser.body}</p>
        <ul aria-label="Who we support" className="mt-8 flex flex-wrap justify-center gap-3">
          {aboutCloser.audiences.map((audience) => (
            <li key={audience} className="rounded-full bg-tl-stone px-4 py-2 text-sm font-extrabold text-tl-ink">
              {audience}
            </li>
          ))}
        </ul>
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
