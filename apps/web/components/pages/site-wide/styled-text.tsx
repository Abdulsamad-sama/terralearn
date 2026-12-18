import type { ReactNode } from "react";
import { COLOUR_CHOICES, FONT_CHOICES } from "@/components/pages/site-wide/font-choices";
import { WORD_SIZES, type StyledParagraph, type StyledRun, type StyledText } from "@/components/pages/site-wide/styled-text-data";

/**
 * Draws text from an /admin text editor with its word styles: bold,
 * italic, underline, strike-through, colour, font and size. Only choices
 * on the lists in font-choices.ts and styled-text-data.ts can appear.
 */

function Run({ run }: { run: StyledRun }) {
  if (run.kind === "break") return <br />;
  const className = [
    run.colour ? COLOUR_CHOICES[run.colour].className : "",
    run.font ? FONT_CHOICES[run.font].word : "",
    run.size ? WORD_SIZES[run.size].className : "",
    run.underline ? "tl-underline" : "",
    run.strike ? "line-through" : "",
  ]
    .filter(Boolean)
    .join(" ");
  let node: ReactNode = run.text;
  if (run.italic) node = <em>{node}</em>;
  if (run.bold) node = <strong>{node}</strong>;
  return className ? <span className={className}>{node}</span> : <>{node}</>;
}

function Runs({ paragraph }: { paragraph: StyledParagraph }) {
  return paragraph.map((run, index) => <Run key={index} run={run} />);
}

/** For a heading or a single line: lines are joined with line breaks. */
export function StyledLine({ text }: { text: StyledText }) {
  return text.map((paragraph, index) => (
    <span key={index}>
      {index > 0 ? <br /> : null}
      <Runs paragraph={paragraph} />
    </span>
  ));
}

/** For body text: one <p> per paragraph. */
export function StyledParagraphs({ text, className }: { text: StyledText; className?: string }) {
  return text.map((paragraph, index) => (
    <p key={index} className={className}>
      <Runs paragraph={paragraph} />
    </p>
  ));
}
