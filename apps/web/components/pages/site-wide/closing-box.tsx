import Link from "next/link";
import { tactileButton } from "@/components/pages/site-wide/button-styles";
import { StyledLine, StyledParagraphs } from "@/components/pages/site-wide/styled-text";
import type { StyledText } from "@/components/pages/site-wide/styled-text-data";
import { styledText, type TextStyle } from "@/components/pages/site-wide/text-style";

/**
 * The light blue box that ends a page (Schools & Organisations, FAQs):
 * heading, a line of text and an orange button, centred. Colours and size
 * from the approved Schools layout doc.
 */
export function ClosingBox({
  id,
  heading,
  headingStyle,
  headingType = "text-tl-feature",
  text,
  button,
}: {
  /** The heading's id, for the section's aria-labelledby. */
  id: string;
  heading: StyledText;
  headingStyle: TextStyle;
  /** The design's heading type: rounded (Schools) or Cabinet Grotesk (FAQs). */
  headingType?: "text-tl-feature" | "text-tl-section";
  text: StyledText;
  button: { label: string; url: string };
}) {
  return (
    <section aria-labelledby={id} className="px-6 pt-8 pb-24 lg:pt-12">
      <div className="mx-auto max-w-4xl rounded-3xl bg-tl-blue-tint px-6 py-14 text-center md:px-16 lg:py-16">
        <h2 id={id} className={styledText(headingType, "text-tl-blue-dark", headingStyle)}>
          <StyledLine text={heading} />
        </h2>
        {text.length > 0 ? (
          <div className="mx-auto mt-6 max-w-2xl space-y-4 text-tl-body text-tl-ink-2">
            <StyledParagraphs text={text} />
          </div>
        ) : null}
        <div className="mt-10">
          <Link href={button.url} className={tactileButton({ tone: "orange" })}>
            {button.label}
          </Link>
        </div>
      </div>
    </section>
  );
}
