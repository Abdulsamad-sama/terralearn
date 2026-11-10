import type { GlobalConfig } from "payload";

const navItemFields = [
  { name: "label", type: "text" as const, required: true },
  { name: "url", type: "text" as const, required: true },
  { name: "page", type: "relationship" as const, relationTo: "pages" as const, required: false },
];

export const Navigation: GlobalConfig = {
  slug: "navigation",
  label: "Navigation",
  admin: {
    group: "Content Manager",
    components: {
      elements: {
        beforeDocumentControls: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
      },
    },
  },
  fields: [
    {
      name: "headerItems",
      type: "array",
      required: true,
      labels: { singular: "Header Item", plural: "Header Items" },
      fields: navItemFields,
    },
    {
      name: "cta",
      type: "group",
      fields: [
        { name: "label", type: "text", required: true, defaultValue: "Get involved" },
        { name: "url", type: "text", required: true, defaultValue: "/get-involved" },
        { name: "page", type: "relationship", relationTo: "pages", required: false },
      ],
    },
    {
      name: "footerLinks",
      type: "array",
      required: true,
      labels: { singular: "Footer Link", plural: "Footer Links" },
      fields: navItemFields,
    },
  ],
};

