import type { CollectionConfig } from "payload";
import { collectionDeleteRevalidationHook, collectionRevalidationHook } from "@/components/payload/access/collection-policies";

export const Categories: CollectionConfig = {
  slug: "categories",
  labels: { singular: "Category", plural: "Categories" },
  defaultSort: "sortOrder",
  admin: {
    group: "Content Manager",
    useAsTitle: "name",
    defaultColumns: ["name", "slug", "sortOrder", "_status", "updatedAt"],
    listSearchableFields: ["name", "slug"],
    components: {
      edit: {
        beforeDocumentControls: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
      },
    },
  },
  versions: { drafts: true },
  hooks: {
    afterChange: [collectionRevalidationHook("categories")],
    afterDelete: [collectionDeleteRevalidationHook("categories")],
  },
  fields: [
    { name: "name", type: "text", required: true, maxLength: 100, admin: { placeholder: "e.g. Forest Guardians" } },
    { name: "slug", type: "text", required: true, unique: true, index: true, admin: { placeholder: "forest-guardians" } },
    { name: "description", type: "textarea", maxLength: 2000, admin: { placeholder: "Describe the stories grouped in this category." } },
    { name: "cover", type: "upload", relationTo: "media", admin: { position: "sidebar" } },
    { name: "sortOrder", type: "number", required: true, defaultValue: 0, min: 0, admin: { position: "sidebar" } },
    {
      name: "videos",
      type: "join",
      collection: "videos",
      on: "categories",
      defaultSort: "sortOrder",
      defaultLimit: 100,
      admin: {
        allowCreate: false,
        defaultColumns: ["title", "providerVideoId", "sortOrder", "_status"],
      },
    },
  ],
};
