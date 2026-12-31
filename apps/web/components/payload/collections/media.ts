import type { CollectionConfig, Validate } from "payload";
import type { Media as MediaDocument } from "@/payload-types";

const imageAltTextRequired: Validate<string, MediaDocument, MediaDocument> = (value, { siblingData }) => {
  const mimeType = siblingData.mimeType;
  if (
    typeof mimeType === "string" &&
    mimeType.startsWith("image/") &&
    (typeof value !== "string" || value.trim().length === 0)
  ) {
    return "Alt text is required for images.";
  }
  return true;
};

export const Media: CollectionConfig = {
  slug: "media",
  admin: {
    group: "Content Manager",
    useAsTitle: "filename",
    defaultColumns: ["filename", "altText", "mimeType", "filesize"],
    listSearchableFields: ["filename", "altText"],
    components: {
      edit: {
        beforeDocumentControls: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
      },
    },
  },
  upload: {
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf", "video/mp4", "video/webm"],
  },
  fields: [
    {
      name: "altText",
      type: "text",
      validate: imageAltTextRequired,
      admin: { placeholder: "Describe what is visible in the image." },
    },
  ],
};