import type { GlobalConfig, TextFieldSingleValidation } from "payload";

/**
 * Footer — what /admin → Content Manager → Footer edits.
 * Every field says where it appears on the website, and what you save is
 * exactly what shows (an empty list shows nothing; no hidden defaults).
 * Database columns are unchanged: only labels, help text, placeholders
 * and checks were added, so no migration is needed.
 */

const LINK_HELP = "Start with / for a page on this site (e.g. /about), or https:// for another website.";

export const validateFooterLink: TextFieldSingleValidation = (value) => {
  const url = (value ?? "").trim();
  if (!url) return "Add a link, e.g. /about";
  if (/^(\/|#|https:\/\/|mailto:)/.test(url)) return true;
  return "Links must start with / (a page on this site), https:// (another website) or mailto: (an email address).";
};

const footerLinkFields = [
  {
    name: "label",
    label: "Text shown",
    type: "text" as const,
    required: true,
    maxLength: 60,
    admin: { placeholder: "About Us", width: "50%" },
  },
  {
    name: "url",
    label: "Link",
    type: "text" as const,
    required: true,
    validate: validateFooterLink,
    admin: { placeholder: "/about", description: LINK_HELP, width: "50%" },
  },
  {
    // Kept so saved data stays valid; the website uses "Link" above.
    name: "page",
    type: "relationship" as const,
    relationTo: "pages" as const,
    required: false,
    admin: { hidden: true },
  },
];

export const Footer: GlobalConfig = {
  slug: "footer",
  label: "Footer",
  admin: {
    group: "Globals",
    description:
      "The footer at the bottom of every page. Everything in it is edited here. Click Save and the website updates straight away.",
    components: {
      elements: {
        beforeDocumentControls: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
      },
    },
  },
  fields: [
    {
      name: "tagline",
      label: "Tagline",
      type: "textarea",
      maxLength: 200,
      // Database default kept as before (changing it needs a migration).
      defaultValue: "Learn it by doing it. Curious minds build a better world.",
      admin: {
        rows: 2,
        placeholder: "Strengthening education with real-world application",
        description: "The short line under the logo. Leave empty to show no tagline.",
      },
    },
    {
      name: "columns",
      label: "Link columns",
      type: "array",
      maxRows: 4,
      labels: { singular: "Column", plural: "Columns" },
      admin: {
        description:
          "Up to 4 columns of links, shown left to right, e.g. “Explore”, “Get in touch” and “Follow” (social media: links starting with https://). Click “Add Column” to start one, then “Add Link” inside it. Drag the ⠿ handle to reorder.",
        initCollapsed: false,
      },
      fields: [
        {
          name: "heading",
          label: "Column heading",
          type: "text",
          required: false,
          maxLength: 40,
          admin: { placeholder: "Explore" },
        },
        {
          name: "links",
          label: "Links in this column",
          type: "array",
          maxRows: 8,
          labels: { singular: "Link", plural: "Links" },
          fields: footerLinkFields,
        },
      ],
    },
    {
      name: "legalLinks",
      label: "Bottom-row links",
      type: "array",
      maxRows: 4,
      labels: { singular: "Link", plural: "Links" },
      admin: {
        description: "Small links on the right of the bottom row, e.g. Privacy Policy (/privacy) and Terms of Use (/terms).",
      },
      fields: footerLinkFields,
    },
    {
      name: "copyrightText",
      label: "Copyright line",
      type: "text",
      maxLength: 120,
      defaultValue: "© {year} TerraLearn · Made for curious minds, ages 5–15.",
      admin: {
        placeholder: "© {year} TerraLearn. All rights reserved.",
        description: "Bottom-left of the footer. Type {year} and the website fills in the current year.",
      },
    },
    {
      name: "newsletter",
      label: "Newsletter sign-up",
      type: "group",
      admin: { description: "An optional email sign-up form under the tagline." },
      fields: [
        { name: "enabled", label: "Show the newsletter sign-up form", type: "checkbox", defaultValue: false },
        {
          name: "heading",
          type: "text",
          defaultValue: "Subscribe to our newsletter",
          admin: { condition: (_, siblingData) => Boolean(siblingData?.enabled) },
        },
        {
          name: "description",
          type: "textarea",
          admin: { rows: 2, condition: (_, siblingData) => Boolean(siblingData?.enabled) },
        },
        {
          name: "buttonLabel",
          label: "Button text",
          type: "text",
          defaultValue: "Subscribe",
          admin: { condition: (_, siblingData) => Boolean(siblingData?.enabled) },
        },
      ],
    },
    {
      name: "showStaffLogin",
      label: "Show the “Staff login” link",
      type: "checkbox",
      defaultValue: true,
      admin: { description: "A small link in the bottom row that takes staff to /admin." },
    },
  ],
};
