import type { RichTextField } from "payload";
import {
  BoldFeature,
  FixedToolbarFeature,
  InlineToolbarFeature,
  ItalicFeature,
  LinkFeature,
  StrikethroughFeature,
  TextStateFeature,
  UnderlineFeature,
  lexicalEditor,
} from "@payloadcms/richtext-lexical";
import { COLOUR_CHOICES, FONT_CHOICES } from "@/components/pages/site-wide/font-choices";
import { WORD_SIZES, editorValueFromText, safeHref } from "@/components/pages/site-wide/styled-text-data";

/**
 * A text box in /admin with a toolbar, like a word processor: select words,
 * then make them bold, italic, underlined or struck through, or pick a
 * colour, font or size for them. Only TerraLearn's lists are offered
 * (font-choices.ts), so whatever is chosen still matches the site.
 *
 * The website draws the saved text with components/pages/site-wide/styled-text.tsx.
 */
const textStates = {
  colour: Object.fromEntries(
    Object.entries(COLOUR_CHOICES).map(([key, colour]) => [key, { label: colour.label, css: { color: colour.hex } }]),
  ),
  font: Object.fromEntries(
    Object.entries(FONT_CHOICES).map(([key, font]) => [key, { label: font.label, css: { "font-family": font.css } }]),
  ),
  size: Object.fromEntries(
    Object.entries(WORD_SIZES).map(([key, size]) => [key, { label: size.label, css: { "font-size": size.css } }]),
  ),
};

const wordFeatures = [
  BoldFeature(),
  ItalicFeature(),
  UnderlineFeature(),
  StrikethroughFeature(),
  TextStateFeature({ state: textStates }),
  FixedToolbarFeature(),
  InlineToolbarFeature(),
];

export const styledTextEditor = lexicalEditor({ features: wordFeatures });

const LINK_HELP = "Use a page on this site (starting with /, e.g. /privacy), a full https:// address, or mailto: for an email.";

/**
 * The same toolbar plus a link button (for answers such as "see our
 * Privacy Policy"). Only typed addresses: a page on this site, an https
 * website or an email. The same check (safeHref) runs on the website.
 */
export const styledTextWithLinksEditor = lexicalEditor({
  features: [
    ...wordFeatures,
    LinkFeature({
      enabledCollections: [],
      fields: ({ defaultFields }) =>
        defaultFields.map((field) =>
          "name" in field && field.name === "url" && field.type === "text"
            ? { ...field, admin: { ...field.admin, description: LINK_HELP }, validate: (value: unknown) => (safeHref(value) ? true : LINK_HELP) }
            : field,
        ),
    }),
  ],
});

type Options = {
  name: string;
  label: string;
  /** The designed wording; each line becomes a paragraph. */
  defaultText?: string;
  required?: boolean;
  description?: string;
  /** Adds the link button to the toolbar. */
  links?: boolean;
};

export function styledTextField({ name, label, defaultText, required = false, description, links = false }: Options): RichTextField {
  return {
    name,
    label,
    type: "richText",
    required,
    editor: links ? styledTextWithLinksEditor : styledTextEditor,
    // A function: filled in when the screen opens, not stored as a database default.
    defaultValue: defaultText ? () => editorValueFromText(defaultText) : undefined,
    admin: {
      description:
        description ??
        "Select words, then use the toolbar to make them bold, italic, underlined, or a different colour, font or size.",
    },
  };
}
