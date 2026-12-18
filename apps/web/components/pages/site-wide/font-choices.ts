/**
 * The fonts an editor can pick in /admin, for a whole heading (the "Style"
 * dropdowns) or for chosen words (the text editor's font button).
 *
 * Each font is loaded in app/fonts/site-fonts.ts and named in app/globals.css
 * (--font-…). Fonts the designs don't use are downloaded by a visitor only
 * when a page uses them.
 *
 * Class names are written out in full so Tailwind can find them:
 * - heading: sets the font of a designed heading style (text-tl-hero, …)
 * - word: sets the font of a run of words
 * - css: what the /admin text editor shows while you edit (the /admin
 *   layout loads the same fonts, under their --font-face-… names)
 */
export const FONT_CHOICES = {
  cabinet: { label: "Cabinet Grotesk (homepage)", heading: "tl-font-cabinet", word: "font-display", css: 'var(--font-cabinet), "Cabinet Grotesk", sans-serif' },
  sora: { label: "Sora (page titles)", heading: "tl-font-sora", word: "font-title", css: 'var(--font-sora), "Sora", sans-serif' },
  nunito: { label: "Nunito (rounded, body text)", heading: "tl-font-nunito", word: "font-rounded", css: 'var(--font-nunito), "Nunito", sans-serif' },
  bricolage: { label: "Bricolage Grotesque", heading: "tl-font-bricolage", word: "font-bricolage", css: 'var(--font-face-bricolage), sans-serif' },
  fredoka: { label: "Fredoka (rounded, playful)", heading: "tl-font-fredoka", word: "font-fredoka", css: 'var(--font-face-fredoka), sans-serif' },
  baloo: { label: "Baloo 2 (rounded, friendly)", heading: "tl-font-baloo", word: "font-baloo", css: 'var(--font-face-baloo), sans-serif' },
  quicksand: { label: "Quicksand (rounded, light)", heading: "tl-font-quicksand", word: "font-quicksand", css: 'var(--font-face-quicksand), sans-serif' },
  poppins: { label: "Poppins", heading: "tl-font-poppins", word: "font-poppins", css: 'var(--font-face-poppins), sans-serif' },
  montserrat: { label: "Montserrat", heading: "tl-font-montserrat", word: "font-montserrat", css: 'var(--font-face-montserrat), sans-serif' },
  inter: { label: "Inter (plain)", heading: "tl-font-inter", word: "font-inter", css: 'var(--font-face-inter), sans-serif' },
  spaceGrotesk: { label: "Space Grotesk", heading: "tl-font-space-grotesk", word: "font-space-grotesk", css: 'var(--font-face-space-grotesk), sans-serif' },
  geist: { label: "Geist (plain)", heading: "tl-font-geist", word: "font-sans", css: 'var(--font-geist-sans), Arial, sans-serif' },
  gelasio: { label: "Gelasio (serif)", heading: "tl-font-gelasio", word: "font-serif", css: 'var(--font-gelasio), Georgia, serif' },
  playfair: { label: "Playfair Display (elegant serif)", heading: "tl-font-playfair", word: "font-playfair", css: 'var(--font-face-playfair), sans-serif' },
  lora: { label: "Lora (book serif)", heading: "tl-font-lora", word: "font-lora", css: 'var(--font-face-lora), sans-serif' },
  dmSerif: { label: "DM Serif Display", heading: "tl-font-dm-serif", word: "font-dm-serif", css: 'var(--font-face-dm-serif), sans-serif' },
  caveat: { label: "Caveat (handwriting)", heading: "tl-font-caveat", word: "font-caveat", css: 'var(--font-face-caveat), sans-serif' },
  patrickHand: { label: "Patrick Hand (handwriting)", heading: "tl-font-patrick-hand", word: "font-patrick-hand", css: 'var(--font-face-patrick-hand), sans-serif' },
} as const;

export type FontChoice = keyof typeof FONT_CHOICES;

/** TerraLearn colours an editor can give a heading or chosen words. */
export const COLOUR_CHOICES = {
  ink: { label: "Black", className: "text-tl-ink", hex: "#2b2620" },
  grey: { label: "Dark grey", className: "text-tl-ink-2", hex: "#5f574e" },
  blue: { label: "TerraLearn blue", className: "text-tl-blue-text", hex: "#3f6daa" },
  navy: { label: "Navy", className: "text-tl-blue-dark", hex: "#2f5689" },
  sea: { label: "Green", className: "text-tl-sea", hex: "#449b35" },
  forest: { label: "Dark green", className: "text-tl-success-text", hex: "#2f7a22" },
  clay: { label: "Clay brown (logo)", className: "text-tl-clay", hex: "#a47148" },
  rust: { label: "Rust red", className: "text-tl-rust", hex: "#b5472f" },
  orange: { label: "Orange", className: "text-tl-orange", hex: "#ff6f1f" },
} as const;

export type ColourChoice = keyof typeof COLOUR_CHOICES;

export const isChoice = <T extends object>(table: T, value: unknown): value is keyof T =>
  typeof value === "string" && Object.hasOwn(table, value);
