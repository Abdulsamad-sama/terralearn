/**
 * Style choices an editor can make for a heading in /admin: font, size and
 * colour, each picked from a short list so every choice still looks right
 * on phones and laptops. "design" keeps what the page was designed with.
 *
 * How it works: the type styles in app/globals.css (text-tl-hero,
 * text-tl-section, …) read --tl-font and --tl-size when they are set, so
 * the classes below change only the font or only the size and keep the
 * rest (weight, spacing, line height) as designed.
 */

export const TEXT_FONTS = {
  design: { label: "As designed", className: "" },
  cabinet: { label: "Cabinet Grotesk", className: "tl-font-cabinet" },
  sora: { label: "Sora", className: "tl-font-sora" },
  nunito: { label: "Nunito (rounded)", className: "tl-font-nunito" },
} as const;

export const TEXT_SIZES = {
  design: { label: "As designed", className: "" },
  s: { label: "Small", className: "tl-size-s" },
  m: { label: "Medium", className: "tl-size-m" },
  l: { label: "Large", className: "tl-size-l" },
  xl: { label: "Extra large", className: "tl-size-xl" },
} as const;

export const TEXT_COLOURS = {
  design: { label: "As designed", className: "" },
  ink: { label: "Black", className: "text-tl-ink" },
  blue: { label: "TerraLearn blue", className: "text-tl-blue-text" },
  clay: { label: "Clay brown (logo)", className: "text-tl-clay" },
  sea: { label: "Green", className: "text-tl-sea" },
  rust: { label: "Rust red", className: "text-tl-rust" },
  orange: { label: "Orange", className: "text-tl-orange" },
} as const;

export type TextFont = keyof typeof TEXT_FONTS;
export type TextSize = keyof typeof TEXT_SIZES;
export type TextColour = keyof typeof TEXT_COLOURS;
export type TextStyle = { font: TextFont; size: TextSize; colour: TextColour };

export const DESIGN_STYLE: TextStyle = { font: "design", size: "design", colour: "design" };

const isKey = <T extends object>(table: T, value: unknown): value is keyof T =>
  typeof value === "string" && Object.hasOwn(table, value);

/** Reads a saved style, falling back to "As designed" for anything unknown. */
export function toTextStyle(saved: { font?: unknown; size?: unknown; colour?: unknown } | null | undefined): TextStyle {
  return {
    font: isKey(TEXT_FONTS, saved?.font) ? saved.font : "design",
    size: isKey(TEXT_SIZES, saved?.size) ? saved.size : "design",
    colour: isKey(TEXT_COLOURS, saved?.colour) ? saved.colour : "design",
  };
}

/**
 * The classes for a heading: its designed type style and colour, with the
 * editor's choices applied. Template strings, not cn(): tailwind-merge
 * would drop one of two text-tl-* classes.
 */
export function styledText(typeClass: string, designColourClass: string, style: TextStyle): string {
  const colour = style.colour === "design" ? designColourClass : TEXT_COLOURS[style.colour].className;
  return [typeClass, colour, TEXT_FONTS[style.font].className, TEXT_SIZES[style.size].className]
    .filter(Boolean)
    .join(" ");
}
