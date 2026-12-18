import type { GlobalConfig } from "payload";
import { SITE_LINK_HELP, siteLinkFieldComponent, validateSiteLink } from "@/components/payload/globals/site-link";

const linkField = {
  name: "url",
  label: "Link",
  type: "text" as const,
  required: true,
  validate: validateSiteLink,
  admin: { description: SITE_LINK_HELP, components: siteLinkFieldComponent },
};

/** Kept so saved data stays valid; the website uses "Link". Hidden because choosing a page here never changed the website. */
const unusedPageField = {
  name: "page",
  type: "relationship" as const,
  relationTo: "pages" as const,
  required: false,
  admin: { hidden: true },
};

const navItemFields = [
  { name: "label", label: "Text shown", type: "text" as const, required: true },
  linkField,
  unusedPageField,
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
        { name: "label", label: "Text shown", type: "text", required: true, defaultValue: "Get involved" },
        { ...linkField, defaultValue: "/get-involved" },
        unusedPageField,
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

