import type { CollectionConfig } from "payload";
import { pageRichTextEditor } from "@/components/payload/blocks/page-sections";
import { collectionDeleteRevalidationHook, collectionRevalidationHook } from "@/components/payload/access/collection-policies";

export const FAQ: CollectionConfig = {
  slug: "faq",
  labels: { singular: "FAQ", plural: "FAQs" },
  defaultSort: "sortOrder",
  admin: {
    group: "Content Manager",
    useAsTitle: "question",
    defaultColumns: ["question", "placement", "sortOrder", "_status", "updatedAt"],
    listSearchableFields: ["question"],
    components: {
      edit: {
        beforeDocumentControls: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
      },
    },
  },
  versions: { drafts: { autosave: false } },
  hooks: {
    afterChange: [collectionRevalidationHook("faq")],
    afterDelete: [collectionDeleteRevalidationHook("faq")],
  },
  fields: [
    { name: "question", type: "text", required: true, maxLength: 180, admin: { placeholder: "e.g. How can my school work with TerraLearn?" } },
    { name: "answer", type: "richText", required: true, editor: pageRichTextEditor, admin: { description: "Write a clear answer using the available text formatting and safe links." } },
    { name: "placement", type: "select", hasMany: true, required: true, admin: { description: "Choose each public page context where this answer should appear." }, options: [
      { label: "General", value: "general" }, { label: "Courses", value: "courses" },
      { label: "Schools & Partners", value: "schools-partners" }, { label: "Get involved", value: "get-involved" },
    ] },
    { name: "sortOrder", type: "number", required: true, defaultValue: 0, min: 0, admin: { position: "sidebar" } },
  ],
};
