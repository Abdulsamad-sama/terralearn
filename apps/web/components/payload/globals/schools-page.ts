import type { Field, GlobalConfig } from "payload";
import {
  DEFAULT_SCHOOLS,
  ICON_COLOURS,
  POINT_ICONS,
  type AudienceSection,
  type SchoolsLink,
} from "@/components/pages/schools/schools-content";
import { editorValueFromStyled, type StyledText } from "@/components/pages/site-wide/styled-text-data";
import { buttonFields, imageField, showField } from "@/components/payload/fields/page-fields";
import { styledTextField } from "@/components/payload/fields/styled-text";
import { textStyleField } from "@/components/payload/fields/text-style";

/**
 * Schools & Organisations — what /admin → Schools & Organisations edits
 * (the page at /partners). Tabs follow the page from top to bottom and
 * every field starts with the approved wording (DEFAULT_SCHOOLS). Text
 * boxes have a toolbar for bold, italic, underline, colour, font and size.
 */

const d = DEFAULT_SCHOOLS;

const asButton = (link: SchoolsLink | null) => (link ? { label: link.label, href: link.url } : null);

/** A text box with a toolbar, starting with the designed words. */
function words(name: string, label: string, text: StyledText, required = false, description?: string): Field {
  const field = styledTextField({ name, label, required, description });
  // A function, so the words fill the box when the screen opens instead of
  // becoming a database default (the migration tool can't write
  // apostrophes in those).
  return { ...field, defaultValue: text.length > 0 ? () => editorValueFromStyled(text) : undefined };
}

const PICTURE_HELP =
  "Leave empty to keep the designed picture. To replace it, upload a new one and write its description for people who can't see it in Media.";

const showPictureField: Field = {
  name: "showPicture",
  label: "Show the picture",
  type: "checkbox",
  defaultValue: true,
};

const optionsOf = (table: Record<string, string | { label: string }>) =>
  Object.entries(table).map(([value, entry]) => ({ value, label: typeof entry === "string" ? entry : entry.label }));

function pointsField(section: AudienceSection): Field {
  return {
    name: "points",
    label: "Points (shown two by two)",
    type: "array",
    labels: { singular: "Point", plural: "Points" },
    maxRows: 8,
    admin: { description: "Drag the ⠿ handle to reorder. Four looks best." },
    defaultValue: section.points.map((point) => ({
      icon: point.icon,
      colour: point.colour,
      title: point.title,
      text: editorValueFromStyled(point.text),
    })),
    fields: [
      {
        type: "row",
        fields: [
          { name: "icon", label: "Icon", type: "select", required: true, defaultValue: "star", options: optionsOf(POINT_ICONS), admin: { width: "50%" } },
          { name: "colour", label: "Icon colour", type: "select", required: true, defaultValue: "blue", options: optionsOf(ICON_COLOURS), admin: { width: "50%" } },
        ],
      },
      { name: "title", label: "Title", type: "text", required: true, maxLength: 60 },
      styledTextField({ name: "text", label: "Text", required: true }),
    ],
  };
}

/** The fields of "For Schools" and "For Organisations". */
function audienceFields(section: AudienceSection): Field[] {
  return [
    showField("Show this section"),
    { name: "label", label: "Section title (shown big)", type: "text", maxLength: 40, defaultValue: section.label },
    textStyleField("Section title style", "headingStyle"),
    words("heading", "Subtitle (under the title)", section.heading, true),
    words("intro", "Introduction", section.intro, false, "Shown beside the title on laptops. Press Enter for a new paragraph."),
    pointsField(section),
    words("extraHeading", "Heading next to the picture (optional)", section.extraHeading),
    words("extraText", "Text next to the picture (optional)", section.extraText, false, "Without a heading or text here, the picture is centred with the button below it."),
    showPictureField,
    imageField("picture", "Picture", PICTURE_HELP),
    buttonFields("button", "Button", asButton(section.button), false),
  ];
}

export const SchoolsPage: GlobalConfig = {
  slug: "schoolsPage",
  label: "Schools & Organisations",
  admin: {
    group: "Content Manager",
    description:
      "The Schools & Organisations page (/partners). The tabs follow the page from top to bottom. Click Save and the website updates within a few seconds.",
    components: {
      elements: {
        beforeDocumentControls: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
      },
    },
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "1. Top of page",
          description: "The page title, the opening lines and two buttons.",
          fields: [
            {
              name: "hero",
              type: "group",
              label: false,
              fields: [
                words("title", "Page title", d.hero.title, true),
                textStyleField("Title style", "titleStyle"),
                words("lead", "Opening line (larger text)", d.hero.lead),
                words("text", "Introduction", d.hero.text),
                buttonFields("primary", "Blue button", asButton(d.hero.primaryButton), true),
                buttonFields("secondary", "Outline button", asButton(d.hero.secondaryButton), false),
              ],
            },
          ],
        },
        {
          label: "2. For Schools",
          description: "Title, subtitle, introduction, the four points, the picture and its button.",
          fields: [{ name: "schools", type: "group", label: false, fields: audienceFields(d.schools) }],
        },
        {
          label: "3. For Organisations",
          description: "Title, subtitle, introduction, the four points, the picture and its button.",
          fields: [{ name: "organisations", type: "group", label: false, fields: audienceFields(d.organisations) }],
        },
        {
          label: "4. Closing",
          description: "The light blue box at the end: heading, text and button.",
          fields: [
            {
              name: "closer",
              type: "group",
              label: false,
              fields: [
                showField("Show this section"),
                words("heading", "Heading", d.closer.heading, true),
                textStyleField("Heading style", "headingStyle"),
                words("text", "Text", d.closer.text),
                buttonFields("button", "Button", asButton(d.closer.button), true),
                // The box design has no picture. Hidden, not removed, so the
                // database columns and anything saved in them are kept.
                { name: "showPicture", type: "checkbox", defaultValue: true, admin: { hidden: true } },
                { name: "picture", type: "upload", relationTo: "media", admin: { hidden: true } },
              ],
            },
          ],
        },
        {
          label: "Search & sharing",
          fields: [
            {
              name: "seo",
              type: "group",
              label: false,
              fields: [
                { name: "metaTitle", label: "Browser tab title", type: "text", maxLength: 60, defaultValue: d.seo.metaTitle, admin: { description: "“| TerraLearn” is added automatically." } },
                { name: "metaDescription", label: "Search description", type: "textarea", maxLength: 160, defaultValue: d.seo.metaDescription, admin: { description: "Shown under the page title in Google and in link previews." } },
              ],
            },
          ],
        },
      ],
    },
  ],
};
