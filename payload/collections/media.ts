import type { Access, CollectionConfig, Validate } from "payload";
import type { Media as MediaDocument } from "@/payload-types";

const panelUser: Access = ({ req }) => {
  const role = req.user?.role;
  return role === "ADMIN" || role === "EDITOR";
};

const adminOnly: Access = ({ req }) => req.user?.role === "ADMIN";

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
    useAsTitle: "filename",
    defaultColumns: ["filename", "altText", "mimeType", "filesize"],
  },
  access: {
    create: panelUser,
    delete: adminOnly,
    read: () => true,
    update: panelUser,
  },
  upload: {
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf"],
  },
  fields: [
    {
      name: "altText",
      type: "text",
      validate: imageAltTextRequired,
    },
  ],
};