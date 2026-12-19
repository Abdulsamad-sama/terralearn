import type { GlobalConfig } from "payload";
import { DEFAULT_ABOUT } from "@/components/pages/about/about-content";
import {
  SITE_LINK_HELP,
  siteLinkFieldComponent,
  validateOptionalSiteLink,
  validateSiteLink,
} from "@/components/payload/globals/site-link";

/**
 * About Us — what /admin → About Us edits (the page at /about).
 * Tabs follow the page from top to bottom. Every field starts with the
 * approved wording (DEFAULT_ABOUT), and Save updates the website straight
 * away. The five S-T-E-A-M tiles are part of the design, not content.
 * (The older "About TerraLearn" entry in Pages was deleted on 2026-12-18.)
 */

const d = DEFAULT_ABOUT;

export const AboutPage: GlobalConfig = {
  slug: "aboutPage",
  label: "About Us",
  admin: {
    group: "Content Manager",
    description:
      "The About Us page (/about). The tabs follow the page from top to bottom. Click Save and the website updates straight away.",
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
          description: "The title, the quote under it and the introduction. The S T E A M tiles come right after.",
          fields: [
            {
              name: "hero",
              type: "group",
              label: false,
              fields: [
                // Pages no longer show a small label above the title (Dec 2026), so
                // every page starts the same way. Hidden, not removed: the
                // database column stays as it is.
                { name: "eyebrow", type: "text", maxLength: 40, defaultValue: "About Us", admin: { hidden: true } },
                { name: "title", label: "Page title", type: "text", required: true, maxLength: 80, defaultValue: d.hero.title },
                { name: "quote", label: "Quote (in italics, under the title)", type: "textarea", maxLength: 300, defaultValue: d.hero.quote, admin: { description: "Leave empty to show none." } },
                { name: "intro", label: "Introduction", type: "textarea", required: true, maxLength: 1000, defaultValue: d.hero.intro },
                {
                  name: "introBold",
                  label: "Words to show in bold",
                  type: "text",
                  maxLength: 120,
                  defaultValue: d.hero.introBold ?? undefined,
                  admin: { description: "Copy the words exactly as they appear in the introduction. Leave empty for no bold." },
                },
              ],
            },
          ],
        },
        {
          label: "2. Why we exist",
          fields: [
            {
              name: "why",
              type: "group",
              label: false,
              fields: [
                { name: "heading", label: "Section title", type: "text", required: true, maxLength: 80, defaultValue: d.why.heading },
                {
                  name: "paragraphs",
                  label: "Paragraphs",
                  type: "array",
                  minRows: 1,
                  maxRows: 6,
                  labels: { singular: "Paragraph", plural: "Paragraphs" },
                  defaultValue: d.why.paragraphs.map((text) => ({ text })),
                  admin: { initCollapsed: false, description: "Shown in this order. Drag the ⠿ handle to reorder." },
                  fields: [{ name: "text", label: "Paragraph", type: "textarea", required: true, maxLength: 1000 }],
                },
                {
                  name: "highlight",
                  label: "Word to show in clay brown",
                  type: "text",
                  maxLength: 40,
                  defaultValue: d.why.highlight ?? undefined,
                  admin: { description: "Shown in bold, in the logo's brown, wherever it appears above (e.g. “Gold.”). Leave empty for none." },
                },
              ],
            },
          ],
        },
        {
          label: "3. Our approach",
          description: "“The science behind our approach” and its research-backed points, then the picture.",
          fields: [
            {
              name: "approach",
              type: "group",
              label: false,
              fields: [
                { name: "heading", label: "Section title", type: "text", required: true, maxLength: 80, defaultValue: d.approach.heading },
                { name: "intro", label: "Introduction", type: "textarea", maxLength: 500, defaultValue: d.approach.intro },
                {
                  name: "points",
                  label: "Points",
                  type: "array",
                  maxRows: 8,
                  labels: { singular: "Point", plural: "Points" },
                  defaultValue: d.approach.points,
                  admin: { initCollapsed: true, description: "Each point has a bold title and a sentence. Some words in the sentence can link to the research." },
                  fields: [
                    { name: "title", label: "Point title", type: "text", required: true, maxLength: 80 },
                    { name: "text", label: "Sentence", type: "textarea", required: true, maxLength: 600 },
                    {
                      type: "row",
                      fields: [
                        { name: "linkWords", label: "Words that link", type: "text", maxLength: 120, admin: { width: "50%", description: "Copy them exactly from the sentence." } },
                        { name: "linkUrl", label: "Link", type: "text", validate: validateOptionalSiteLink, admin: { width: "50%", placeholder: "https://", description: "Opens in a new tab." } },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              name: "picture",
              type: "group",
              label: "Picture after this section",
              fields: [
                { name: "show", label: "Show a picture here", type: "checkbox", defaultValue: true },
                {
                  name: "image",
                  label: "Picture",
                  type: "upload",
                  relationTo: "media",
                  admin: {
                    condition: (_data, siblingData) => Boolean(siblingData?.show),
                    description: "Leave empty to use the young scientist illustration.",
                  },
                },
              ],
            },
          ],
        },
        {
          label: "4. Mission & vision",
          fields: [
            {
              name: "mission",
              type: "group",
              label: "Mission (left)",
              fields: [
                { name: "heading", label: "Title", type: "text", required: true, maxLength: 60, defaultValue: d.mission.heading },
                { name: "text", label: "Text", type: "textarea", required: true, maxLength: 500, defaultValue: d.mission.text },
              ],
            },
            {
              name: "vision",
              type: "group",
              label: "Vision (right)",
              fields: [
                { name: "heading", label: "Title", type: "text", required: true, maxLength: 60, defaultValue: d.vision.heading },
                { name: "text", label: "Text", type: "textarea", required: true, maxLength: 500, defaultValue: d.vision.text },
              ],
            },
          ],
        },
        {
          label: "5. Closing",
          description: "The last section, with the S T E A M blocks and two buttons.",
          fields: [
            {
              name: "closer",
              type: "group",
              label: false,
              fields: [
                { name: "heading", label: "Section title", type: "text", required: true, maxLength: 80, defaultValue: d.closer.heading },
                { name: "text", label: "Text", type: "textarea", maxLength: 800, defaultValue: d.closer.text },
                {
                  type: "row",
                  fields: [
                    { name: "primaryLabel", label: "Blue button text", type: "text", required: true, maxLength: 40, defaultValue: d.closer.primaryButton.label, admin: { width: "50%" } },
                    { name: "primaryUrl", label: "Blue button link", type: "text", required: true, validate: validateSiteLink, defaultValue: d.closer.primaryButton.url, admin: { width: "50%", description: SITE_LINK_HELP, components: siteLinkFieldComponent } },
                  ],
                },
                {
                  type: "row",
                  fields: [
                    { name: "secondaryLabel", label: "Grey button text", type: "text", maxLength: 40, defaultValue: d.closer.secondaryButton?.label, admin: { width: "50%", description: "Leave empty to show only the blue button." } },
                    { name: "secondaryUrl", label: "Grey button link", type: "text", validate: validateOptionalSiteLink, defaultValue: d.closer.secondaryButton?.url, admin: { width: "50%", components: siteLinkFieldComponent } },
                  ],
                },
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
