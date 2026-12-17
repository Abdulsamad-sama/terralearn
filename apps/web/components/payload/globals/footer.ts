import type { GlobalConfig } from "payload";

const footerLinkFields = [
  { name: "label", type: "text" as const, required: true },
  { name: "url", type: "text" as const, required: true },
  { name: "page", type: "relationship" as const, relationTo: "pages" as const, required: false },
];

export const Footer: GlobalConfig = {
  slug: "footer",
  label: "Footer",
  admin: {
    group: "Globals",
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
      defaultValue: "Learn it by doing it. Curious minds build a better world.",
      admin: { rows: 2 },
    },
    {
      name: "columns",
      label: "Link columns",
      type: "array",
      maxRows: 4,
      labels: { singular: "Column", plural: "Columns" },
      fields: [
        { name: "heading", type: "text", required: false },
        {
          name: "links",
          type: "array",
          labels: { singular: "Link", plural: "Links" },
          fields: footerLinkFields,
        },
      ],
    },
    {
      name: "legalLinks",
      label: "Legal links",
      type: "array",
      labels: { singular: "Legal link", plural: "Legal links" },
      fields: footerLinkFields,
    },
    {
      name: "copyrightText",
      label: "Copyright text",
      type: "text",
      defaultValue: "© {year} TerraLearn · Made for curious minds, ages 5–15.",
      admin: {
        description: "Use {year} as a placeholder for the current year.",
      },
    },
    {
      name: "newsletter",
      label: "Newsletter",
      type: "group",
      fields: [
        { name: "enabled", label: "Show newsletter form", type: "checkbox", defaultValue: false },
        { name: "heading", type: "text", defaultValue: "Subscribe to our newsletter" },
        { name: "description", type: "textarea", admin: { rows: 2 } },
        { name: "buttonLabel", type: "text", defaultValue: "Subscribe" },
      ],
    },
    {
      name: "showStaffLogin",
      label: "Show staff login link",
      type: "checkbox",
      defaultValue: true,
    },
  ],
};

