import type { GlobalConfig, Validate } from "payload";

const httpsUrl: Validate = (value) => {
  if (value === null || value === undefined || value === "") return true;
  if (typeof value !== "string") return "Enter a valid HTTPS URL.";
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password
      ? true
      : "Social links must use HTTPS and cannot include credentials.";
  } catch {
    return "Enter a valid HTTPS URL.";
  }
};

export const SiteSettings: GlobalConfig = {
  slug: "siteSettings",
  label: "Site Settings",
  admin: {
    group: "Content Manager",
    components: {
      elements: {
        beforeDocumentControls: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
      },
    },
  },
  fields: [
    { name: "siteName", type: "text", required: true, maxLength: 80, defaultValue: "TerraLearn", admin: { placeholder: "TerraLearn" } },
    { name: "tagline", type: "text", maxLength: 180, admin: { placeholder: "Stories for a brighter future" } },
    { name: "contactEmail", type: "email", admin: { placeholder: "hello@terralearn.org" } },
    { name: "socialLinks", type: "array", maxRows: 8, labels: { singular: "Social link", plural: "Social links" }, fields: [
      { name: "label", type: "text", required: true, maxLength: 40, admin: { placeholder: "Instagram" } },
      { name: "url", type: "text", required: true, validate: httpsUrl, maxLength: 2048, admin: { placeholder: "https://instagram.com/terralearn" } },
    ] },
    { name: "footerText", type: "textarea", maxLength: 500, admin: { placeholder: "A short note to appear in the site footer." } },
    { name: "logo", type: "upload", relationTo: "media" },
    { name: "defaultShareImage", type: "upload", relationTo: "media" },
  ],
};
