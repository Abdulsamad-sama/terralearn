import Link from "next/link";
import {
  Atom,
  BookOpen,
  Calculator,
  ChartLine,
  Film,
  FlaskConical,
  Globe,
  GraduationCap,
  HeartHandshake,
  Laptop,
  Layers,
  Lightbulb,
  Megaphone,
  Palette,
  Puzzle,
  Recycle,
  School,
  Sprout,
  Star,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { steamBlocks } from "@/components/pages/home/home-content";
import { HomeIllustration } from "@/components/pages/home/home-illustration";
import { tactileButton } from "@/components/pages/site-wide/button-styles";
import { StyledLine, StyledParagraphs } from "@/components/pages/site-wide/styled-text";
import { styledText } from "@/components/pages/site-wide/text-style";
import {
  ICON_COLOURS,
  SECTION_IDS,
  type AudienceSection,
  type PointIcon,
  type SchoolsContent,
  type SchoolsLink,
  type SchoolsPoint,
} from "@/components/pages/schools/schools-content";

/**
 * SCHOOLS & ORGANISATIONS PAGE (/partners), Dec 2026.
 * Same look as Home and About: all white, Sora ExtraBold page title, blue
 * rounded section titles, pictures between sections, no boxes. Layout
 * idea from LEGO Education's teacher page: heading beside its paragraph,
 * a grid of four points, a closing "request a meeting" band.
 * The words come from /admin → Schools & Organisations (schools-content.ts).
 */
export function SchoolsPage({ content }: { content: SchoolsContent }) {
  return (
    <div className="bg-white font-rounded text-tl-ink">
      <SchoolsHero hero={content.hero} />
      {content.schools.show ? <Audience id={SECTION_IDS.schools} section={content.schools} pictureSide="left" /> : null}
      {content.organisations.show ? (
        <Audience id={SECTION_IDS.organisations} section={content.organisations} pictureSide="right" />
      ) : null}
      {content.closer.show ? <SchoolsCloser closer={content.closer} /> : null}
    </div>
  );
}

const ICONS: Record<PointIcon, LucideIcon> = {
  book: BookOpen,
  flask: FlaskConical,
  bulb: Lightbulb,
  chart: ChartLine,
  globe: Globe,
  people: Users,
  film: Film,
  layers: Layers,
  school: School,
  graduation: GraduationCap,
  heart: HeartHandshake,
  sprout: Sprout,
  puzzle: Puzzle,
  palette: Palette,
  calculator: Calculator,
  atom: Atom,
  laptop: Laptop,
  megaphone: Megaphone,
  recycle: Recycle,
  star: Star,
};

function ButtonLink({ link, tone }: { link: SchoolsLink; tone: "primary" | "secondary" }) {
  return (
    <Link href={link.url} className={tactileButton({ tone })}>
      {link.label}
    </Link>
  );
}

/** SCHOOLS › 1. Title, opening line, introduction and two buttons. */
function SchoolsHero({ hero }: { hero: SchoolsContent["hero"] }) {
  return (
    <section aria-labelledby="schools-title" className="px-6 pt-16 pb-16 lg:pt-24 lg:pb-20">
      <div className="mx-auto max-w-5xl text-center">
        <h1 id="schools-title" className={styledText("text-tl-page-title", "text-tl-ink", hero.titleStyle)}>
          <StyledLine text={hero.title} />
        </h1>
        {hero.lead.length > 0 ? (
          <div className="mx-auto mt-8 max-w-3xl text-xl leading-relaxed font-semibold text-tl-ink md:text-2xl md:leading-relaxed">
            <StyledParagraphs text={hero.lead} />
          </div>
        ) : null}
        {hero.text.length > 0 ? (
          <div className="mx-auto mt-6 max-w-2xl space-y-4 text-tl-body text-tl-ink-2">
            <StyledParagraphs text={hero.text} />
          </div>
        ) : null}
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <ButtonLink link={hero.primaryButton} tone="primary" />
          {hero.secondaryButton ? <ButtonLink link={hero.secondaryButton} tone="secondary" /> : null}
        </div>
      </div>
    </section>
  );
}

/** SCHOOLS › 2 and 3. "For Schools" and "For Organisations". */
function Audience({ id, section, pictureSide }: { id: string; section: AudienceSection; pictureSide: "left" | "right" }) {
  const titleId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={titleId} className="scroll-mt-24 px-6 py-16 lg:py-24">
      <div className="mx-auto max-w-6xl">
        {/* Heading beside its introduction on laptops; one above the other on phones. */}
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
          <div>
            {section.label ? (
              <p className="text-tl-eyebrow text-tl-sea">{section.label}</p>
            ) : null}
            <h2 id={titleId} className={`mt-4 ${styledText("text-tl-feature", "text-tl-blue-text", section.headingStyle)}`}>
              <StyledLine text={section.heading} />
            </h2>
          </div>
          {section.intro.length > 0 ? (
            <div className="space-y-5 text-tl-body text-tl-ink-2 lg:pt-12">
              <StyledParagraphs text={section.intro} />
            </div>
          ) : null}
        </div>

        {section.points.length > 0 ? (
          <ul className="mt-14 grid gap-x-16 gap-y-12 md:grid-cols-2 lg:mt-20">
            {section.points.map((point, index) => (
              <Point key={index} point={point} />
            ))}
          </ul>
        ) : null}

        <Spotlight section={section} titleId={titleId} pictureSide={pictureSide} />
      </div>
    </section>
  );
}

/** One point: a coloured line icon, a title and a sentence. No box around it. */
function Point({ point }: { point: SchoolsPoint }) {
  const Icon = ICONS[point.icon];
  return (
    <li className="flex gap-5">
      <Icon aria-hidden="true" strokeWidth={2.25} className={cn("mt-1 size-11 shrink-0", ICON_COLOURS[point.colour].className)} />
      <div>
        <h3 className="font-rounded text-2xl leading-tight font-black text-tl-ink">{point.title}</h3>
        <div className="mt-3 text-tl-body text-tl-ink-2">
          <StyledParagraphs text={point.text} />
        </div>
      </div>
    </li>
  );
}

/**
 * The picture, the optional extra heading and text, and the section's
 * button. With extra words: picture beside them. Without: picture centred
 * with the button below.
 */
function Spotlight({ section, titleId, pictureSide }: { section: AudienceSection; titleId: string; pictureSide: "left" | "right" }) {
  const hasWords = section.extraHeading.length > 0 || section.extraText.length > 0;
  if (!hasWords && !section.picture && !section.button) return null;

  const picture = section.picture ? (
    <HomeIllustration
      image={section.picture}
      sizes="(min-width: 1024px) 560px, 90vw"
      className={cn(
        "mx-auto h-auto w-auto transition-transform duration-300 ease-out hover:-rotate-1 hover:scale-105",
        section.picture.width > section.picture.height ? "max-h-112 rounded-3xl" : "max-h-112",
      )}
    />
  ) : null;

  if (!hasWords) {
    return (
      <div className="mt-16 flex flex-col items-center gap-10 lg:mt-20">
        {picture}
        {section.button ? <ButtonLink link={section.button} tone="primary" /> : null}
      </div>
    );
  }

  const extraTitleId = `${titleId}-extra`;
  return (
    <div className="mt-16 grid items-center gap-10 lg:mt-24 lg:grid-cols-2 lg:gap-16">
      {picture ? <div className={pictureSide === "right" ? "lg:order-2" : undefined}>{picture}</div> : null}
      <div aria-labelledby={section.extraHeading.length > 0 ? extraTitleId : undefined} role="group">
        {section.extraHeading.length > 0 ? (
          <h3 id={extraTitleId} className="font-rounded text-3xl leading-tight font-black text-tl-ink md:text-4xl">
            <StyledLine text={section.extraHeading} />
          </h3>
        ) : null}
        {section.extraText.length > 0 ? (
          <div className="mt-5 space-y-5 text-tl-body text-tl-ink-2">
            <StyledParagraphs text={section.extraText} />
          </div>
        ) : null}
        {section.button ? (
          <div className="mt-8">
            <ButtonLink link={section.button} tone="primary" />
          </div>
        ) : null}
      </div>
    </div>
  );
}

const BLOCK_TONES: Record<(typeof steamBlocks)[number]["tone"], string> = {
  sea: "bg-tl-sea text-white",
  blue: "bg-tl-blue text-white",
  rust: "bg-tl-rust text-white",
  orange: "bg-tl-orange text-white",
  beige: "bg-tl-beige text-tl-ink",
};

/** SCHOOLS › 4. Closing, like the Home and About closings, with a picture beside it on laptops. */
function SchoolsCloser({ closer }: { closer: SchoolsContent["closer"] }) {
  return (
    <section aria-labelledby="schools-closer-title" className="px-6 pt-16 pb-24 lg:pt-24">
      <div
        className={cn(
          "mx-auto grid max-w-5xl items-center gap-10",
          closer.picture ? "lg:grid-cols-5 lg:gap-16" : undefined,
        )}
      >
        {closer.picture ? (
          <HomeIllustration
            image={closer.picture}
            sizes="(min-width: 1024px) 360px, 70vw"
            className="mx-auto h-auto max-h-80 w-auto transition-transform duration-300 ease-out hover:-rotate-2 hover:scale-105 lg:col-span-2 lg:max-h-96"
          />
        ) : null}
        <div className={cn("text-center", closer.picture ? "lg:col-span-3 lg:text-left" : undefined)}>
          <ul
            aria-label="STEAM subjects"
            className={cn("flex justify-center gap-3", closer.picture ? "lg:justify-start" : undefined)}
          >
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
          <h2
            id="schools-closer-title"
            className={`mt-8 ${styledText("text-tl-feature", "text-tl-blue-text", closer.headingStyle)}`}
          >
            <StyledLine text={closer.heading} />
          </h2>
          {closer.text.length > 0 ? (
            <div className="mt-6 space-y-4 text-tl-body text-tl-ink-2">
              <StyledParagraphs text={closer.text} />
            </div>
          ) : null}
          <div className="mt-10">
            <ButtonLink link={closer.button} tone="primary" />
          </div>
        </div>
      </div>
    </section>
  );
}
