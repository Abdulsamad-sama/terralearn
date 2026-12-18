import { COLOUR_CHOICES, FONT_CHOICES, isChoice, type ColourChoice, type FontChoice } from "@/components/pages/site-wide/font-choices";

/**
 * Text typed in an /admin text editor, where single words can be made bold,
 * italic, underlined, struck through, coloured, set in another font or made
 * bigger/smaller, and (in some boxes) linked. The editor saves Lexical JSON; toStyledText() reads it
 * into the small shape below, keeping only choices on the lists, and
 * styled-text.tsx draws it.
 */

export const WORD_SIZES = {
  smaller: { label: "Smaller", className: "tl-word-smaller", css: "0.8em" },
  bigger: { label: "Bigger", className: "tl-word-bigger", css: "1.25em" },
  biggest: { label: "Much bigger", className: "tl-word-biggest", css: "1.6em" },
} as const;

export type WordSize = keyof typeof WORD_SIZES;

export type StyledRun =
  | { kind: "break" }
  | {
      kind: "text";
      text: string;
      bold: boolean;
      italic: boolean;
      underline: boolean;
      strike: boolean;
      colour: ColourChoice | null;
      font: FontChoice | null;
      size: WordSize | null;
      /** Where the words link to, or null. Only safe links are kept (see safeHref). */
      href: string | null;
    };

/** One paragraph (or, in a heading, one line) of styled words. */
export type StyledParagraph = StyledRun[];
export type StyledText = StyledParagraph[];

const BOLD = 1;
const ITALIC = 2;
const STRIKE = 4;
const UNDERLINE = 8;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const childrenOf = (value: unknown): unknown[] =>
  isRecord(value) && Array.isArray(value.children) ? value.children : [];

/**
 * A link typed in /admin, if it is safe to put on the page: a page on this
 * website ("/about", "#faqs"), an https website or an email address.
 * Anything else (javascript:, http:, "//other-site") is dropped and the
 * words show without a link.
 */
export function safeHref(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const url = value.trim();
  if (url.length === 0 || url.length > 2048 || /[\\\s]/.test(url)) return null;
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  if (url.startsWith("#") && url.length > 1) return url;
  if (/^https:\/\/[^/]/i.test(url) || /^mailto:[^@\s]+@[^@\s]+$/i.test(url)) return url;
  return null;
}

/** The address of a link the editor saved ("Custom URL" links only). */
function linkUrl(node: Record<string, unknown>): string | null {
  const fields = isRecord(node.fields) ? node.fields : {};
  if (fields.linkType !== undefined && fields.linkType !== "custom") return null;
  return safeHref(fields.url ?? node.url);
}

function toRun(node: unknown, href: string | null = null): StyledRun[] {
  if (!isRecord(node)) return [];
  if (node.type === "linebreak") return [{ kind: "break" }];
  if (node.type === "link" || node.type === "autolink") {
    const url = linkUrl(node);
    return childrenOf(node).flatMap((child) => toRun(child, url ?? href));
  }
  if (node.type !== "text") return childrenOf(node).flatMap((child) => toRun(child, href));
  if (typeof node.text !== "string" || node.text.length === 0) return [];
  const format = typeof node.format === "number" ? node.format : 0;
  const state = isRecord(node.$) ? node.$ : {};
  return [
    {
      kind: "text",
      text: node.text,
      bold: (format & BOLD) !== 0,
      italic: (format & ITALIC) !== 0,
      underline: (format & UNDERLINE) !== 0,
      strike: (format & STRIKE) !== 0,
      colour: isChoice(COLOUR_CHOICES, state.colour) ? state.colour : null,
      font: isChoice(FONT_CHOICES, state.font) ? state.font : null,
      size: isChoice(WORD_SIZES, state.size) ? state.size : null,
      href,
    },
  ];
}

/** Reads saved editor JSON. Anything unrecognised is dropped. */
export function toStyledText(saved: unknown): StyledText {
  const root = isRecord(saved) ? saved.root : null;
  return childrenOf(root)
    .map((paragraph) => childrenOf(paragraph).flatMap((node) => toRun(node)))
    .filter((paragraph) => paragraph.some((run) => run.kind === "text" && run.text.trim().length > 0));
}

/** Plain words, e.g. for a page title, alt text or an aria label. */
export function plainText(text: StyledText): string {
  return text
    .map((paragraph) => paragraph.map((run) => (run.kind === "text" ? run.text : " ")).join(""))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Plain text as styled text (one paragraph per line), e.g. for designed defaults. */
export function styledFromText(text: string): StyledText {
  return text
    .split("\n")
    .filter((line) => line.trim().length > 0)
    .map((line) => [
      { kind: "text", text: line, bold: false, italic: false, underline: false, strike: false, colour: null, font: null, size: null, href: null },
    ]);
}

/** Plain text as editor JSON: the starting value of a field in /admin. */
export function editorValueFromText(text: string) {
  const paragraphs = text.split("\n").filter((line) => line.trim().length > 0);
  return {
    root: {
      type: "root",
      format: "",
      indent: 0,
      version: 1,
      direction: "ltr",
      children: paragraphs.map((line) => ({
        type: "paragraph",
        format: "",
        indent: 0,
        version: 1,
        direction: "ltr",
        textFormat: 0,
        textStyle: "",
        children: [{ type: "text", text: line, format: 0, style: "", mode: "normal", detail: 0, version: 1 }],
      })),
    },
  };
}

const textNode = (text: string) => ({ type: "text", text, format: 0, style: "", mode: "normal", detail: 0, version: 1 });

/** Styled text back to editor JSON with its words and links (used for designed defaults). */
export function editorValueFromStyled(text: StyledText) {
  return {
    root: {
      type: "root",
      format: "",
      indent: 0,
      version: 1,
      direction: "ltr",
      children: text.map((paragraph) => ({
        type: "paragraph",
        format: "",
        indent: 0,
        version: 1,
        direction: "ltr",
        textFormat: 0,
        textStyle: "",
        children: paragraph.map((run) => {
          if (run.kind === "break") return { type: "linebreak", version: 1 };
          if (!run.href) return textNode(run.text);
          return {
            type: "link",
            format: "",
            indent: 0,
            version: 3,
            direction: "ltr",
            fields: { linkType: "custom", url: run.href, newTab: false },
            children: [textNode(run.text)],
          };
        }),
      })),
    },
  };
}
