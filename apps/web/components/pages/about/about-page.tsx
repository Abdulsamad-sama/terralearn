import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";
import type { AboutContent, AboutPicture } from "@/components/pages/about/about-content";
import { steamBlocks } from "@/components/pages/home/home-content";
import { HomeIllustration } from "@/components/pages/home/home-illustration";
import { tactileButton } from "@/components/pages/site-wide/button-styles";

/**
 * ABOUT US PAGE (approved Dec 2026).
 * All white, black text in one centred column, a picture between sections.
 * Fonts: the big title is Sora ExtraBold (800); every section title uses
 * the blue "Animated learning series" style from the homepage.
 * The words come from /admin → About Us (see about-content.ts for the shape).
 * The site-wide header and footer are added around this by the layout.
 */
export function AboutPage({ content }: { content: AboutContent }) {
  return (
    <div className="bg-white font-rounded text-tl-ink">
      <AboutHero hero={content.hero} />
      <SteamTiles />
      <WhyWeExist why={content.why} />
      <OurApproach approach={content.approach} />
      {content.picture ? <SectionPicture picture={content.picture} /> : null}
      <MissionAndVision mission={content.mission} vision={content.vision} />
      <AboutCloser closer={content.closer} />
    </div>
  );
}

/** Section titles: the homepage's "Animated learning series" style. */
const SECTION_TITLE = "text-tl-feature text-tl-blue-text";

/**
 * Shows `text`, wrapping each place `phrase` appears with `wrap`.
 * If the phrase is empty or not found, the text shows as it is.
 */
function withPhrase(text: string, phrase: string | null, wrap: (part: string, key: number) => ReactNode, firstOnly = false): ReactNode {
  if (!phrase || !text.includes(phrase)) return text;
  const parts = firstOnly ? [text.slice(0, text.indexOf(phrase)), text.slice(text.indexOf(phrase) + phrase.length)] : text.split(phrase);
  return parts.flatMap((part, index) => (index === 0 ? [part] : [wrap(phrase, index), part]));
}

/** ABOUT › 1. Title, quote and introduction. */
function AboutHero({ hero }: { hero: AboutContent["hero"] }) {
  return (
    <section aria-labelledby="about-title" className="px-6 pt-16 pb-12 lg:pt-24">
      {/* Wide enough that the title stays on one line on laptops; the
          quote and introduction keep their narrower reading width. */}
      <div className="mx-auto max-w-6xl text-center">
        {hero.eyebrow ? <p className="text-tl-eyebrow text-tl-ink-3">{hero.eyebrow}</p> : null}
        <h1 id="about-title" className="mt-5 text-tl-page-title text-balance text-tl-ink">
          {hero.title}
        </h1>
        {hero.quote ? (
          <blockquote className="mx-auto mt-10 max-w-2xl text-xl leading-relaxed font-semibold text-tl-ink italic md:text-2xl md:leading-relaxed">
            {hero.quote}
          </blockquote>
        ) : null}
      </div>
      <p className="mx-auto mt-10 max-w-2xl text-tl-body text-tl-ink-2">
        {withPhrase(hero.intro, hero.introBold, (part, key) => (
          <strong key={key} className="font-extrabold text-tl-ink">
            {part}
          </strong>
        ))}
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

/** ABOUT › 1b. The five STEAM subject tiles (3 on top, 2 below), from Figma. Part of the design. */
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

/** ABOUT › 2. Why we exist. */
function WhyWeExist({ why }: { why: AboutContent["why"] }) {
  return (
    <section aria-labelledby="about-why-title" className="px-6 py-14 lg:py-20">
      <div className="mx-auto max-w-2xl">
        <h2 id="about-why-title" className={`${SECTION_TITLE} text-center`}>
          {why.heading}
        </h2>
        <div className="mt-8 space-y-6 text-tl-body text-tl-ink-2">
          {why.paragraphs.map((paragraph, index) => (
            <p key={index}>
              {withPhrase(paragraph, why.highlight, (part, key) => (
                <strong key={key} className="font-black text-tl-clay">
                  {part}
                </strong>
              ))}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

/** ABOUT › 3. The science behind our approach — points, no boxes. */
function OurApproach({ approach }: { approach: AboutContent["approach"] }) {
  return (
    <section aria-labelledby="about-approach-title" className="px-6 py-14 lg:py-20">
      <div className="mx-auto max-w-2xl">
        <h2 id="about-approach-title" className={`${SECTION_TITLE} text-center`}>
          {approach.heading}
        </h2>
        {approach.intro ? <p className="mt-6 text-tl-body text-tl-ink-2">{approach.intro}</p> : null}

        {approach.points.length > 0 ? (
          <ol className="mt-12 space-y-10">
            {approach.points.map((point, index) => (
              <li key={index}>
                <h3 className="font-rounded text-2xl leading-tight font-black text-tl-ink">{point.title}</h3>
                <p className="mt-3 text-tl-body text-tl-ink-2">
                  {point.linkUrl
                    ? withPhrase(
                        point.text,
                        point.linkWords,
                        (part, key) => <ResearchLink key={key} href={point.linkUrl ?? ""} text={part} />,
                        true,
                      )
                    : point.text}
                </p>
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    </section>
  );
}

function ResearchLink({ href, text }: { href: string; text: string }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="font-bold text-tl-blue-text underline decoration-2 underline-offset-4 hover:text-tl-blue-dark focus-visible:rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/40"
    >
      {text}
      {external ? (
        <>
          <ArrowUpRight aria-hidden="true" className="ml-0.5 inline size-4 align-text-top" />
          <span className="sr-only"> (opens in a new tab)</span>
        </>
      ) : null}
    </a>
  );
}

/** A centred picture between two sections. */
function SectionPicture({ picture }: { picture: AboutPicture }) {
  return (
    <div className="flex justify-center px-6 py-10">
      <HomeIllustration
        image={{ ...picture, figmaLayer: "About › picture after the approach" }}
        sizes="320px"
        className="max-h-96 w-auto transition-transform duration-300 ease-out hover:-rotate-2 hover:scale-105"
      />
    </div>
  );
}

/** ABOUT › 4. Our mission and our vision, side by side. */
function MissionAndVision({ mission, vision }: Pick<AboutContent, "mission" | "vision">) {
  return (
    <section aria-label={`${mission.heading} and ${vision.heading}`} className="px-6 py-14 lg:py-20">
      <div className="mx-auto grid max-w-5xl gap-14 text-center md:grid-cols-2 md:gap-16">
        {[mission, vision].map((item) => (
          <article key={item.heading}>
            <h2 className={SECTION_TITLE}>{item.heading}</h2>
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
function AboutCloser({ closer }: { closer: AboutContent["closer"] }) {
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
          {closer.heading}
        </h2>
        {closer.text ? <p className="mt-6 text-tl-body text-tl-ink-2">{closer.text}</p> : null}
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link href={closer.primaryButton.url} className={tactileButton({ tone: "primary" })}>
            {closer.primaryButton.label}
          </Link>
          {closer.secondaryButton ? (
            <Link href={closer.secondaryButton.url} className={tactileButton({ tone: "secondary" })}>
              {closer.secondaryButton.label}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
