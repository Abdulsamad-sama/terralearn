import type { CollectionConfig, Validate } from "payload";
import { collectionDeleteRevalidationHook, collectionRevalidationHook } from "@/components/payload/access/collection-policies";

const httpsUrl: Validate = (value) => {
  if (value === null || value === undefined || value === "") return true;
  if (typeof value !== "string") return "Enter a valid HTTPS URL.";
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password
      ? true
      : "External links must use HTTPS and cannot include credentials.";
  } catch {
    return "Enter a valid HTTPS URL.";
  }
};

export const Logos: CollectionConfig = {
  slug: "logos",
  labels: { singular: "Partner logo", plural: "Partner logos" },
  defaultSort: "sortOrder",
  admin: {
    group: "Content Manager",
    useAsTitle: "name",
    defaultColumns: ["name", "logo", "sortOrder", "_status", "updatedAt"],
    listSearchableFields: ["name"],
    components: {
      edit: {
        beforeDocumentControls: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
      },
    },
  },
  versions: { drafts: { autosave: false } },
  hooks: {
    afterChange: [collectionRevalidationHook("logos")],
    afterDelete: [collectionDeleteRevalidationHook("logos")],
  },
  fields: [
    { name: "name", type: "text", required: true, maxLength: 120, admin: { placeholder: "e.g. Green Futures Foundation" } },
    { name: "logo", type: "upload", relationTo: "media", required: true, admin: { description: "The related Media record must have descriptive alt text." } },
    { name: "link", type: "text", validate: httpsUrl, maxLength: 2048, admin: { placeholder: "https://partner.org" } },
    { name: "sortOrder", type: "number", required: true, defaultValue: 0, min: 0, admin: { position: "sidebar" } },
  ],
};
