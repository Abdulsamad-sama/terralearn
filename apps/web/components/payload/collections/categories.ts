import type { CollectionConfig } from "payload";
import { CLASS_LEVELS, SUBJECT_COLOURS, SUBJECT_ICONS } from "@/components/pages/library/library-content";

/** The classes a subject or video is for (Primary 1 – JSS 3), shared with Videos. */
export const classesField = (description: string) =>
  ({
    name: "classes",
    label: "Classes",
    type: "select",
    hasMany: true,
    options: Object.entries(CLASS_LEVELS).map(([value, label]) => ({ label, value })),
    admin: { description },
  }) as const;


export const Categories: CollectionConfig = {
  slug: "categories",
  // Each category is a subject in the Learning Library (/explore), with
  // its own page of episodes at /categories/<slug>.
  labels: { singular: "Category", plural: "Categories" },
  defaultSort: "sortOrder",
  admin: {
    group: "Content Manager",
    useAsTitle: "name",
    description:
      "The subjects in the Learning Library. A subject with no published videos shows “Coming soon”; once its first video is published it opens on its own.",
    defaultColumns: ["name", "slug", "showInLibrary", "sortOrder", "_status", "updatedAt"],
    listSearchableFields: ["name", "slug"],
    components: {
      edit: {
        beforeDocumentControls: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
      },
    },
  },
  versions: { drafts: true },
  fields: [
    { name: "name", type: "text", required: true, maxLength: 100, admin: { placeholder: "e.g. Forest Guardians" } },
    { name: "slug", type: "text", required: true, unique: true, index: true, admin: { placeholder: "forest-guardians" } },
    {
      name: "description",
      type: "textarea",
      maxLength: 2000,
      admin: {
        placeholder: "Describe the stories grouped in this category.",
        description: "Shown on the subject's box in the Learning Library and at the top of its page. One or two short sentences.",
      },
    },
    classesField("Who the subject is for. Shown as tags (e.g. Primary 1 – 5, JSS 1 – 3) and used by the Class filter."),
    {
      type: "row",
      fields: [
        {
          name: "icon",
          label: "Icon",
          type: "select",
          defaultValue: "globe",
          options: Object.entries(SUBJECT_ICONS).map(([value, label]) => ({ label, value })),
          admin: { width: "50%", description: "Shown while the subject has no picture." },
        },
        {
          name: "colour",
          label: "Icon colour",
          type: "select",
          defaultValue: "blue",
          options: Object.entries(SUBJECT_COLOURS).map(([value, label]) => ({ label, value })),
          admin: { width: "50%" },
        },
      ],
    },
    {
      name: "cover",
      label: "Picture",
      type: "upload",
      relationTo: "media",
      admin: {
        position: "sidebar",
        description: "Shown on the subject's box once it has videos. Leave empty to use the first episode's picture.",
      },
    },
    {
      name: "showInLibrary",
      label: "Show in the Learning Library",
      type: "checkbox",
      defaultValue: true,
      admin: { position: "sidebar", description: "Untick to keep this category off the Learning Library page." },
    },
    {
      name: "sortOrder",
      type: "number",
      required: true,
      defaultValue: 0,
      min: 0,
      admin: { position: "sidebar", description: "Lower numbers come first in the Learning Library." },
    },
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
