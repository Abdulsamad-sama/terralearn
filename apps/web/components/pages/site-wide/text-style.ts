import { COLOUR_CHOICES, FONT_CHOICES, isChoice } from "@/components/pages/site-wide/font-choices";

/**
 * Style choices an editor can make for a whole heading in /admin: font,
 * size, weight, colour, alignment, italic and underline. "As designed"
 * keeps what the page was designed with.
 *
 * How it works: the type styles in app/globals.css (text-tl-hero,
 * text-tl-section, …) read --tl-font, --tl-size and --tl-weight when they
 * are set, so each choice changes only that one thing and keeps the rest
 * (spacing, line height) as designed. Sizes grow and shrink with the
 * screen, so every size still fits on a phone.
 *
 * To style single words instead, use the text editor (styled-text.tsx).
 */

export const TEXT_FONTS = {
  design: { label: "As designed", className: "" },
  ...Object.fromEntries(
    Object.entries(FONT_CHOICES).map(([key, font]) => [key, { label: font.label, className: font.heading }]),
  ),
} as Record<"design" | keyof typeof FONT_CHOICES, { label: string; className: string }>;

export const TEXT_SIZES = {
  design: { label: "As designed", className: "" },
  xs: { label: "Extra small", className: "tl-size-xs" },
  s: { label: "Small", className: "tl-size-s" },
  m: { label: "Medium", className: "tl-size-m" },
  l: { label: "Large", className: "tl-size-l" },
  xl: { label: "Extra large", className: "tl-size-xl" },
  xxl: { label: "Huge", className: "tl-size-xxl" },
} as const;

export const TEXT_WEIGHTS = {
  design: { label: "As designed", className: "" },
  regular: { label: "Regular", className: "tl-weight-400" },
  medium: { label: "Medium", className: "tl-weight-500" },
  semibold: { label: "Semi-bold", className: "tl-weight-600" },
  bold: { label: "Bold", className: "tl-weight-700" },
  extrabold: { label: "Extra bold", className: "tl-weight-800" },
  black: { label: "Black (heaviest)", className: "tl-weight-900" },
} as const;

export const TEXT_COLOURS = {
  design: { label: "As designed", className: "" },
  ...Object.fromEntries(
    Object.entries(COLOUR_CHOICES).map(([key, colour]) => [key, { label: colour.label, className: colour.className }]),
  ),
} as Record<"design" | keyof typeof COLOUR_CHOICES, { label: string; className: string }>;

export const TEXT_ALIGNS = {
  design: { label: "As designed", className: "" },
  left: { label: "Left", className: "tl-align-left" },
  center: { label: "Centre", className: "tl-align-center" },
  right: { label: "Right", className: "tl-align-right" },
} as const;

export type TextFont = keyof typeof TEXT_FONTS;
export type TextSize = keyof typeof TEXT_SIZES;
export type TextWeight = keyof typeof TEXT_WEIGHTS;
export type TextColour = keyof typeof TEXT_COLOURS;
export type TextAlign = keyof typeof TEXT_ALIGNS;
export type TextStyle = {
  font: TextFont;
  size: TextSize;
  weight: TextWeight;
  colour: TextColour;
  align: TextAlign;
  italic: boolean;
  underline: boolean;
};

export const DESIGN_STYLE: TextStyle = {
  font: "design",
  size: "design",
  weight: "design",
  colour: "design",
  align: "design",
  italic: false,
  underline: false,
};

type SavedStyle = {
  font?: unknown;
  size?: unknown;
  weight?: unknown;
  colour?: unknown;
  align?: unknown;
  italic?: unknown;
  underline?: unknown;
};

/** Reads a saved style, falling back to "As designed" for anything unknown. */
export function toTextStyle(saved: SavedStyle | null | undefined): TextStyle {
  return {
    font: isChoice(TEXT_FONTS, saved?.font) ? saved.font : "design",
    size: isChoice(TEXT_SIZES, saved?.size) ? saved.size : "design",
    weight: isChoice(TEXT_WEIGHTS, saved?.weight) ? saved.weight : "design",
    colour: isChoice(TEXT_COLOURS, saved?.colour) ? saved.colour : "design",
    align: isChoice(TEXT_ALIGNS, saved?.align) ? saved.align : "design",
    italic: saved?.italic === true,
    underline: saved?.underline === true,
  };
}

/**
 * The classes for a heading: its designed type style and colour, with the
 * editor's choices applied. Template strings, not cn(): tailwind-merge
 * would drop one of two text-tl-* classes.
 */
export function styledText(typeClass: string, designColourClass: string, style: TextStyle): string {
  const colour = style.colour === "design" ? designColourClass : TEXT_COLOURS[style.colour].className;
  return [
    typeClass,
    colour,
    TEXT_FONTS[style.font].className,
    TEXT_SIZES[style.size].className,
    TEXT_WEIGHTS[style.weight].className,
    TEXT_ALIGNS[style.align].className,
    style.italic ? "italic" : "",
    style.underline ? "tl-underline" : "",
  ]
    .filter(Boolean)
    .join(" ");
}
