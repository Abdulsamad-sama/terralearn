import type { GroupField } from "payload";
import { TEXT_COLOURS, TEXT_FONTS, TEXT_SIZES } from "@/components/pages/site-wide/text-style";

const optionsOf = (table: Record<string, { label: string }>) =>
  Object.entries(table).map(([value, { label }]) => ({ value, label }));

/**
 * A "Style" group for a heading in /admin: Font, Size and Colour, each
 * picked from a short list (components/pages/site-wide/text-style.ts).
 * "As designed" keeps the look the page was designed with.
 */
export function textStyleField(label = "Style", name = "style"): GroupField {
  return {
    name,
    label,
    type: "group",
    admin: {
      description: "Leave on “As designed” to keep the design. Every choice adjusts itself for phones.",
    },
    fields: [
      {
        type: "row",
        fields: [
          { name: "font", label: "Font", type: "select", defaultValue: "design", options: optionsOf(TEXT_FONTS), admin: { width: "33%" } },
          { name: "size", label: "Size", type: "select", defaultValue: "design", options: optionsOf(TEXT_SIZES), admin: { width: "33%" } },
          { name: "colour", label: "Colour", type: "select", defaultValue: "design", options: optionsOf(TEXT_COLOURS), admin: { width: "33%" } },
        ],
      },
    ],
  };
}
