import type { GroupField } from "payload";
import {
  TEXT_ALIGNS,
  TEXT_COLOURS,
  TEXT_FONTS,
  TEXT_SIZES,
  TEXT_WEIGHTS,
} from "@/components/pages/site-wide/text-style";

const optionsOf = (table: Record<string, { label: string }>) =>
  Object.entries(table).map(([value, { label }]) => ({ value, label }));

const select = (name: string, label: string, table: Record<string, { label: string }>, width: string) => ({
  name,
  label,
  type: "select" as const,
  defaultValue: "design",
  options: optionsOf(table),
  admin: { width },
});

/**
 * A "Style" group for a whole heading in /admin: font, size, weight,
 * colour, alignment, italic and underline
 * (components/pages/site-wide/text-style.ts). "As designed" keeps the look
 * the page was designed with. To style only some words, use the text
 * editor's buttons instead.
 */
export function textStyleField(label = "Style", name = "style"): GroupField {
  return {
    name,
    label,
    type: "group",
    admin: {
      description:
        "Changes the whole heading. Leave on “As designed” to keep the design. Sizes adjust themselves for phones.",
    },
    fields: [
      {
        type: "row",
        fields: [
          select("font", "Font", TEXT_FONTS, "34%"),
          select("size", "Size", TEXT_SIZES, "22%"),
          select("weight", "Weight", TEXT_WEIGHTS, "22%"),
          select("colour", "Colour", TEXT_COLOURS, "22%"),
        ],
      },
      {
        type: "row",
        fields: [
          select("align", "Alignment", TEXT_ALIGNS, "34%"),
          { name: "italic", label: "Italic", type: "checkbox", defaultValue: false, admin: { width: "22%" } },
          { name: "underline", label: "Underline", type: "checkbox", defaultValue: false, admin: { width: "22%" } },
        ],
      },
    ],
  };
}
