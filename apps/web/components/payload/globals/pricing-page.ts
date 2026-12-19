import type { Field, GlobalConfig } from "payload";
import { AUDIENCE_ICONS, DEFAULT_PRICING } from "@/components/pages/pricing/pricing-content";
import { editorValueFromStyled, type StyledText } from "@/components/pages/site-wide/styled-text-data";
import { buttonFields, imageField, showField } from "@/components/payload/fields/page-fields";
import { styledTextField } from "@/components/payload/fields/styled-text";
import { textStyleField } from "@/components/payload/fields/text-style";

/**
 * Pricing page — what /admin → Pricing page edits (the page at /pricing).
 * Tabs follow the page from top to bottom and every field starts with the
 * approved wording (DEFAULT_PRICING). Emails left in the email box are in
 * /admin → Waitlist, marked "pricing".
 */

const d = DEFAULT_PRICING;

/** A text box with a toolbar, starting with the designed words. */
function words(name: string, label: string, text: StyledText, required = false, description?: string): Field {
  const field = styledTextField({ name, label, required, description });
  // A function, so the words fill the box when the screen opens instead of
  // becoming a database default (the migration tool can't write
  // apostrophes in those).
  return { ...field, defaultValue: text.length > 0 ? () => editorValueFromStyled(text) : undefined };
}

/** A one-line box starting with the designed words (a function, for the same reason). */
function line(name: string, label: string, value: string, maxLength: number, description?: string, width?: "50%"): Field {
  return { name, label, type: "text", maxLength, defaultValue: () => value, admin: { description, width } };
}

const PICTURE_HELP =
  "Leave empty to keep the designed character. To replace it, upload a picture with a see-through background. Shown on laptops only.";

export const PricingPage: GlobalConfig = {
  slug: "pricingPage",
  label: "Pricing page",
  admin: {
    group: "Content Manager",
    description:
      "The Pricing page (/pricing). The tabs follow the page from top to bottom. Click Save and the website updates within a few seconds. Emails left on the page are in Waitlist.",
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
          description: "The small green label, the title, the small grey words after it, one line, and who it's for.",
          fields: [
            {
              name: "hero",
              type: "group",
              label: false,
              fields: [
                line("eyebrow", "Small label above the title", d.hero.eyebrow, 30, "Leave empty to hide it."),
                words("title", "Page title", d.hero.title, true),
                textStyleField("Title style", "titleStyle"),
                line("titleNote", "Small words after the title", d.hero.titleNote, 30, "Shown smaller and grey, straight after the title, e.g. “, for now”."),
                words("intro", "Line under the title", d.hero.intro),
                {
                  name: "audiences",
                  label: "Who it's for",
                  type: "array",
                  labels: { singular: "Label", plural: "Labels" },
                  maxRows: 6,
                  admin: { description: "The light blue labels under the line. Drag ⠿ to reorder." },
                  defaultValue: d.hero.audiences,
                  fields: [
                    {
                      type: "row",
                      fields: [
                        { name: "label", label: "Text", type: "text", required: true, maxLength: 30, admin: { width: "60%" } },
                        {
                          name: "icon",
                          label: "Icon",
                          type: "select",
                          required: true,
                          defaultValue: "home",
                          options: Object.entries(AUDIENCE_ICONS).map(([value, label]) => ({ label, value })),
                          admin: { width: "40%" },
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "2. What you get",
          description: "The box in the middle: the blue top, the ticked list, the button and the characters beside it.",
          fields: [
            {
              name: "plan",
              type: "group",
              label: false,
              fields: [
                line("label", "Small heading in the blue top", d.plan.label, 40),
                {
                  type: "row",
                  fields: [
                    line("price", "Big word", d.plan.price, 16, undefined, "50%"),
                    line("priceNote", "Small words beside it", d.plan.priceNote, 20, undefined, "50%"),
                  ],
                },
                line("subline", "Line under it", d.plan.subline, 80, "Leave empty to hide it."),
                {
                  name: "features",
                  label: "Ticked list",
                  type: "array",
                  labels: { singular: "Item", plural: "Items" },
                  maxRows: 10,
                  admin: { description: "Each item gets a green tick. Drag ⠿ to reorder." },
                  defaultValue: d.plan.features,
                  fields: [
                    { name: "title", label: "What's included", type: "text", required: true, maxLength: 60 },
                    { name: "text", label: "Short line under it (optional)", type: "text", maxLength: 120 },
                  ],
                },
                buttonFields("button", "Blue button", { label: d.plan.button?.label ?? "", href: d.plan.button?.url ?? "" }, false),
                line("footnote", "Small line under the button", d.plan.footnote, 100, "Leave empty to hide it."),
                {
                  type: "row",
                  fields: [
                    imageField("leftPicture", "Character on the left", PICTURE_HELP),
                    imageField("rightPicture", "Character on the right", PICTURE_HELP),
                  ],
                },
                {
                  type: "row",
                  fields: [
                    { name: "showLeftPicture", label: "Show the left character", type: "checkbox", defaultValue: true, admin: { width: "50%" } },
                    { name: "showRightPicture", label: "Show the right character", type: "checkbox", defaultValue: true, admin: { width: "50%" } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "3. Reward & email",
          description: "The light blue box: the orange sticker, the reward label, heading, text and the email box.",
          fields: [
            {
              name: "notify",
              type: "group",
              label: false,
              fields: [
                showField("Show this section"),
                {
                  type: "row",
                  fields: [
                    line("stickerBig", "Sticker: big text", d.notify.stickerBig, 8, "Leave empty to hide the sticker.", "50%"),
                    line("stickerSmall", "Sticker: small text", d.notify.stickerSmall, 12, undefined, "50%"),
                  ],
                },
                line("badge", "White label above the heading", d.notify.badge, 40, "Leave empty to hide it."),
                words("heading", "Heading", d.notify.heading, true),
                textStyleField("Heading style", "headingStyle"),
                words("text", "Text", d.notify.text),
                {
                  type: "row",
                  fields: [
                    line("placeholder", "Hint inside the email box", d.notify.placeholder, 40, undefined, "50%"),
                    line("buttonLabel", "Button text", d.notify.buttonLabel, 30, undefined, "50%"),
                  ],
                },
                line("successMessage", "Message after someone signs up", d.notify.successMessage, 160),
              ],
            },
          ],
        },
        {
          label: "4. Closing line",
          description: "The line and link at the end of the page.",
          fields: [
            {
              name: "faqLine",
              type: "group",
              label: false,
              fields: [
                showField("Show this line"),
                line("text", "Text", d.faqLine.text, 80),
                buttonFields("link", "Link", { label: d.faqLine.link?.label ?? "", href: d.faqLine.link?.url ?? "" }, false),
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
