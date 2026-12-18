import type { Field, GlobalConfig } from "payload";
import { DEFAULT_HOME } from "@/components/pages/home/home-content";
import { textStyleField } from "@/components/payload/fields/text-style";
import {
  SITE_LINK_HELP,
  siteLinkFieldComponent,
  validateOptionalSiteLink,
  validateSiteLink,
} from "@/components/payload/globals/site-link";

/**
 * Home — what /admin → Home edits (the homepage, /).
 * Tabs follow the page from top to bottom. Every field starts with the
 * wording the site already shows (DEFAULT_HOME), and Save updates the
 * website within a few seconds. Images not uploaded here keep the
 * designed ones. The older "Home" screen (CMS sections) is hidden; its
 * data is kept in the database.
 */

const d = DEFAULT_HOME;

/** A button: "Text shown" and "Link" side by side. */
function buttonFields(prefix: string, label: string, defaults: { label: string; href: string } | null, required: boolean): Field {
  return {
    type: "row",
    fields: [
      {
        name: `${prefix}Label`,
        label: `${label}: text shown`,
        type: "text",
        required,
        maxLength: 40,
        defaultValue: defaults?.label,
        admin: { width: "50%", description: required ? undefined : "Leave text and link empty to hide this button." },
      },
      {
        name: `${prefix}Url`,
        label: `${label}: link`,
        type: "text",
        required,
        validate: required ? validateSiteLink : validateOptionalSiteLink,
        defaultValue: defaults?.href,
        admin: { width: "50%", description: SITE_LINK_HELP, components: siteLinkFieldComponent },
      },
    ],
  };
}

const showField = (label: string): Field => ({
  name: "show",
  label,
  type: "checkbox",
  defaultValue: true,
});

function imageField(name: string, label: string, description: string): Field {
  return {
    name,
    label,
    type: "upload",
    relationTo: "media",
    admin: { description },
  };
}

const IMAGE_HELP =
  "Leave empty to keep the designed picture. To replace it, upload a new one (a cut-out with a see-through background looks best) and write its description for people who can't see it in Media.";

export const HomePage: GlobalConfig = {
  slug: "homePage",
  label: "Home",
  admin: {
    group: "Content Manager",
    description:
      "The homepage (/). The tabs follow the page from top to bottom. Click Save and the website updates within a few seconds.",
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
          description: "The big headline, two buttons, the picture and the SDG Series card.",
          fields: [
            {
              name: "hero",
              type: "group",
              label: false,
              fields: [
                {
                  name: "headline",
                  label: "Headline",
                  type: "text",
                  required: true,
                  maxLength: 90,
                  defaultValue: d.hero.headline,
                },
                {
                  name: "leafWord",
                  label: "Word with the green leaf",
                  type: "text",
                  defaultValue: d.hero.leafWord ?? undefined,
                  admin: {
                    description:
                      "The first “o” of this word is drawn as the TerraLearn leaf. Copy the word exactly as it is in the headline. Leave empty for no leaf.",
                  },
                },
                textStyleField("Headline style"),
                buttonFields("primary", "Blue button", d.hero.primaryButton, true),
                buttonFields("secondary", "Outline button", d.hero.secondaryButton, false),
                imageField("image", "Picture", IMAGE_HELP),
                {
                  name: "seriesCard",
                  label: "SDG Series card (floating next to the picture)",
                  type: "group",
                  fields: [
                    showField("Show the card"),
                    {
                      type: "row",
                      fields: [
                        { name: "status", label: "Small green label", type: "text", maxLength: 30, defaultValue: d.hero.seriesCard?.status, admin: { width: "50%" } },
                        { name: "title", label: "Title", type: "text", maxLength: 40, defaultValue: d.hero.seriesCard?.title, admin: { width: "50%" } },
                      ],
                    },
                    buttonFields("button", "Card button", d.hero.seriesCard?.button ?? null, false),
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "2. Moving words",
          description: "The strip of words that slides across under the top of the page.",
          fields: [
            {
              name: "ticker",
              type: "group",
              label: false,
              fields: [
                showField("Show the moving words"),
                {
                  name: "words",
                  label: "Words",
                  type: "array",
                  maxRows: 12,
                  labels: { singular: "Word", plural: "Words" },
                  admin: { description: "Shown in this order, then repeated. Drag the ⠿ handle to reorder." },
                  defaultValue: d.ticker.words.map((word) => ({ word })),
                  fields: [{ name: "word", label: "Word", type: "text", required: true, maxLength: 24 }],
                },
                textStyleField("Words style"),
              ],
            },
          ],
        },
        {
          label: "3. What we offer",
          description: "The section heading and the features, each with a picture.",
          fields: [
            {
              name: "offer",
              type: "group",
              label: false,
              fields: [
                showField("Show this section"),
                { name: "eyebrow", label: "Small label above the heading", type: "text", maxLength: 40, defaultValue: d.offer.eyebrow, admin: { description: "Leave empty to show none." } },
                { name: "heading", label: "Heading", type: "text", required: true, maxLength: 90, defaultValue: d.offer.heading },
                textStyleField("Heading style"),
                {
                  name: "features",
                  label: "Features",
                  type: "array",
                  minRows: 1,
                  maxRows: 6,
                  labels: { singular: "Feature", plural: "Features" },
                  admin: { description: "Pictures alternate left and right. Drag the ⠿ handle to reorder." },
                  defaultValue: d.offer.features.map((feature) => ({ title: feature.title, text: feature.body })),
                  fields: [
                    { name: "title", label: "Title", type: "text", required: true, maxLength: 60 },
                    { name: "text", label: "Text", type: "textarea", required: true, maxLength: 400 },
                    imageField("image", "Picture", IMAGE_HELP),
                  ],
                },
                textStyleField("Feature titles style", "featureTitleStyle"),
              ],
            },
          ],
        },
        {
          label: "4. FAQs",
          description: "The questions themselves are in /admin → FAQs (those tagged “General”).",
          fields: [
            {
              name: "faq",
              type: "group",
              label: false,
              fields: [
                showField("Show this section"),
                { name: "heading", label: "Heading", type: "text", required: true, maxLength: 60, defaultValue: d.faq.heading },
                textStyleField("Heading style"),
                { name: "maxItems", label: "How many questions to show", type: "number", min: 1, max: 12, defaultValue: d.faq.maxItems },
                { name: "helpBefore", label: "Help line: text before the link", type: "text", maxLength: 80, defaultValue: d.faq.helpBefore },
                buttonFields("help", "Help line link", d.faq.helpLink, false),
                { name: "helpAfter", label: "Help line: text after the link", type: "text", maxLength: 80, defaultValue: d.faq.helpAfter },
              ],
            },
          ],
        },
        {
          label: "5. Closing",
          description: "The S T E A M blocks, the closing heading and two buttons.",
          fields: [
            {
              name: "closer",
              type: "group",
              label: false,
              fields: [
                showField("Show this section"),
                { name: "showSteamBlocks", label: "Show the S T E A M blocks", type: "checkbox", defaultValue: true },
                { name: "heading", label: "Heading", type: "text", required: true, maxLength: 90, defaultValue: d.closer.heading },
                textStyleField("Heading style"),
                buttonFields("primary", "Blue button", d.closer.primaryButton, true),
                buttonFields("secondary", "Second button", d.closer.secondaryButton, false),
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
                { name: "metaTitle", label: "Browser tab title", type: "text", maxLength: 60, defaultValue: d.seo.metaTitle },
                {
                  name: "metaDescription",
                  label: "Search description",
                  type: "textarea",
                  maxLength: 160,
                  defaultValue: d.seo.metaDescription,
                  admin: { description: "Shown under the page title in Google and in link previews." },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
