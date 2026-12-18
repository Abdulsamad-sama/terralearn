import type { ReactNode } from "react";
import Link from "next/link";
import { COLOUR_CHOICES, FONT_CHOICES } from "@/components/pages/site-wide/font-choices";
import { WORD_SIZES, type StyledParagraph, type StyledRun, type StyledText } from "@/components/pages/site-wide/styled-text-data";

/**
 * Draws text from an /admin text editor with its word styles: bold,
 * italic, underline, strike-through, colour, font, size and links. Only
 * choices on the lists in font-choices.ts and styled-text-data.ts can
 * appear, and only links that passed safeHref().
 */

const LINK_CLASS = "font-bold text-tl-blue-text underline underline-offset-4 hover:text-tl-blue-dark";

function Linked({ href, children }: { href: string; children: ReactNode }) {
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} className={LINK_CLASS}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={LINK_CLASS} rel="noopener noreferrer">
      {children}
    </a>
  );
}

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
  if (className) node = <span className={className}>{node}</span>;
  return run.href ? <Linked href={run.href}>{node}</Linked> : <>{node}</>;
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
