import { cva, type VariantProps } from "class-variance-authority";

/**
 * Button looks from the Figma homepage design.
 *
 * - "tactile": square-ish uppercase buttons with a darker edge underneath
 *   that press down when clicked (header "Get started", closing section).
 * - "pill": rounded buttons used in the hero.
 */
export const tactileButton = cva(
  [
    "inline-flex items-center justify-center gap-2 rounded-xl font-rounded font-extrabold uppercase tracking-widest",
    "transition-transform duration-150 ease-out hover:-translate-y-0.5",
    "active:translate-y-1 active:shadow-tl-press-none",
    "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/40",
  ],
  {
    variants: {
      tone: {
        primary: "bg-tl-blue text-white shadow-tl-press-blue",
        secondary: "bg-tl-stone text-tl-ink shadow-tl-press-stone",
        // Dark text: white on this orange is too faint to read (2.8:1).
        orange: "bg-tl-orange text-tl-ink shadow-tl-press-orange",
      },
      size: {
        sm: "min-h-11 px-5 text-xs",
        lg: "min-h-13 px-7 text-sm",
      },
    },
    defaultVariants: { tone: "primary", size: "lg" },
  },
);

export const pillButton = cva(
  [
    "inline-flex min-h-14 items-center justify-center gap-2 rounded-full px-7 font-rounded text-base font-bold",
    "transition duration-150 ease-out hover:-translate-y-0.5",
    "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/40",
  ],
  {
    variants: {
      tone: {
        primary: "bg-tl-blue text-white hover:bg-tl-blue-dark",
        outline: "border border-tl-line bg-white text-tl-ink hover:border-tl-ink-3",
      },
    },
    defaultVariants: { tone: "primary" },
  },
);

export type TactileButtonProps = VariantProps<typeof tactileButton>;
export type PillButtonProps = VariantProps<typeof pillButton>;
