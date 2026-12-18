import Link from "next/link";
import { ArrowUp, Minus, Plus } from "lucide-react";
import { ClosingBox } from "@/components/pages/site-wide/closing-box";
import {
  StyledLine,
  StyledParagraphs,
} from "@/components/pages/site-wide/styled-text";
import { styledText } from "@/components/pages/site-wide/text-style";
import {
  FAQ_GROUP_IDS,
  FAQ_GROUP_KEYS,
  FAQ_TOPICS_ID,
  type FaqGroup,
  type FaqGroupKey,
  type FaqsContent,
} from "@/components/pages/faqs/faqs-content";

/**
 * FAQS PAGE (/faqs), Dec 2026. Same look as Home, About and Schools:
 * white, headings in Cabinet Grotesk (as on the homepage), topic links
 * under the title, each group's title beside its questions on laptops,
 * the homepage's open/close question rows (thin lines, no boxes), and the
 * light blue closing box. The words come from /admin → FAQs page
 * (faqs-content.ts holds the approved wording it starts with).
 */
export function FaqsPage({ content }: { content: FaqsContent }) {
  const groups = FAQ_GROUP_KEYS.map((key) => ({
    key,
    group: content.groups[key],
  })).filter(({ group }) => group.show && group.questions.length > 0);
  return (
    <div className="bg-white font-rounded text-tl-ink">
      <FaqsHero hero={content.hero} groups={groups} />
      {groups.map(({ key, group }, index) => (
        <FaqGroupSection
          key={key}
          groupKey={key}
          group={group}
          openFirst={index === 0}
          showBack={groups.length > 1}
        />
      ))}
      {content.closer.show ? (
        <ClosingBox
          id="faqs-closer-title"
          heading={content.closer.heading}
          headingStyle={content.closer.headingStyle}
          headingType="text-tl-section"
          text={content.closer.text}
          button={content.closer.button}
        />
      ) : null}
    </div>
  );
}

type ShownGroup = { key: FaqGroupKey; group: FaqGroup };

/** FAQS › 1. Title, one line of introduction and a link to each group. */
function FaqsHero({
  hero,
  groups,
}: {
  hero: FaqsContent["hero"];
  groups: ShownGroup[];
}) {
  return (
    <section
      aria-labelledby="faqs-title"
      className="px-6 pt-16 pb-8 lg:pt-24 lg:pb-10"
    >
      <div className="mx-auto max-w-4xl text-center">
        <h1
          id="faqs-title"
          className={styledText("text-tl-hero", "text-tl-ink", hero.titleStyle)}
        >
          <StyledLine text={hero.title} />
        </h1>
        {hero.intro.length > 0 ? (
          <div className="mx-auto mt-8 max-w-2xl text-xl leading-relaxed font-semibold text-tl-ink-2 md:text-2xl md:leading-relaxed">
            <StyledParagraphs text={hero.intro} />
          </div>
        ) : null}
        {groups.length > 1 ? (
          <nav
            id={FAQ_TOPICS_ID}
            aria-label="Question topics"
            className="mt-10 scroll-mt-28"
          >
            <ul className="flex flex-wrap justify-center gap-3">
              {groups.map(({ key, group }) => (
                <li key={key}>
                  <Link
                    href={`#${FAQ_GROUP_IDS[key]}`}
                    className="inline-flex min-h-11 items-center rounded-full bg-tl-blue-tint px-5 font-rounded text-base font-extrabold text-tl-blue-dark transition-colors hover:bg-tl-blue hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/40"
                  >
                    {group.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
    </section>
  );
}

/** FAQS › 2–5. One group: its title (staying in view on laptops) beside its questions. */
function FaqGroupSection({
  groupKey,
  group,
  openFirst,
  showBack,
}: {
  groupKey: FaqGroupKey;
  group: FaqGroup;
  openFirst: boolean;
  /** "Back to topics" only when the topic links are shown. */
  showBack: boolean;
}) {
  const id = FAQ_GROUP_IDS[groupKey];
  const titleId = `${id}-title`;
  const count = group.questions.length;
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className="scroll-mt-24 px-6 py-8 lg:py-10"
    >
      <div className="mx-auto grid max-w-6xl gap-8 border-t border-tl-line pt-10 lg:grid-cols-12 lg:gap-16 lg:pt-14">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2
              id={titleId}
              className={styledText(
                "text-tl-section",
                "text-tl-blue-text",
                group.titleStyle,
              )}
            >
              {group.title}
            </h2>
            <p className="mt-4 text-tl-eyebrow text-tl-ink-3">
              {count} {count === 1 ? "question" : "questions"}
            </p>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="border-t border-tl-line">
            {group.questions.map((item, index) => (
              <details
                key={index}
                name={`faq-${id}`}
                open={openFirst && index === 0}
                className="group border-b border-tl-line"
              >
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 font-rounded text-lg font-extrabold text-tl-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/40 md:text-xl tl-summary">
                  {item.question}
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-lg bg-tl-cream text-tl-ink shadow-tl-press-cream transition-colors group-open:bg-tl-blue group-open:text-white group-open:shadow-tl-press-blue"
                  >
                    <Plus
                      className="size-4 group-open:hidden"
                      strokeWidth={3}
                    />
                    <Minus
                      className="hidden size-4 group-open:block"
                      strokeWidth={3}
                    />
                  </span>
                </summary>
                <div className="space-y-4 pb-6 pr-4 font-rounded text-base leading-relaxed text-tl-ink-2 md:pr-14 md:text-lg md:leading-relaxed">
                  <StyledParagraphs text={item.answer} />
                </div>
              </details>
            ))}
          </div>
          {showBack ? (
            <p className="mt-8">
              <Link
                href={`#${FAQ_TOPICS_ID}`}
                className="inline-flex items-center gap-2 font-rounded text-sm font-extrabold text-tl-blue-text hover:text-tl-blue-dark"
              >
                <ArrowUp
                  aria-hidden="true"
                  className="size-4"
                  strokeWidth={3}
                />
                Back to topics
              </Link>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
