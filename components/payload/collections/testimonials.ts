import { APIError, type CollectionBeforeChangeHook, type CollectionConfig } from "payload";
import type { Testimonial } from "@/payload-types";
import { collectionDeleteRevalidationHook, collectionRevalidationHook } from "@/components/payload/access/collection-policies";

export function assertTestimonialConsent(status: unknown, consentConfirmed: unknown): void {
  if (status === "published" && consentConfirmed !== true) {
    throw new APIError("Confirm adult testimonial consent before publishing.", 400);
  }
}

const requireConsentToPublish: CollectionBeforeChangeHook<Testimonial> = ({ data, originalDoc }) => {
  assertTestimonialConsent(
    data._status ?? originalDoc?._status,
    data.consentConfirmed ?? originalDoc?.consentConfirmed,
  );
  return data;
};

export const Testimonials: CollectionConfig = {
  slug: "testimonials",
  labels: { singular: "Testimonial", plural: "Testimonials" },
  defaultSort: "sortOrder",
  admin: {
    group: "Content Manager",
    useAsTitle: "name",
    defaultColumns: ["name", "roleOrganization", "consentConfirmed", "sortOrder", "_status"],
    listSearchableFields: ["name", "roleOrganization", "quote"],
    components: {
      edit: {
        beforeDocumentControls: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
      },
    },
  },
  versions: { drafts: { autosave: false } },
  hooks: {
    beforeChange: [requireConsentToPublish],
    afterChange: [collectionRevalidationHook("testimonials")],
    afterDelete: [collectionDeleteRevalidationHook("testimonials")],
  },
  fields: [
    { name: "quote", type: "textarea", required: true, maxLength: 1200, admin: { placeholder: "Share the adult's words exactly as approved.", rows: 5 } },
    { name: "name", type: "text", required: true, maxLength: 60, admin: { description: "Use an adult's first name or initials only. Never enter a child's name.", placeholder: "e.g. Amina or A. O." } },
    { name: "roleOrganization", type: "text", maxLength: 120, admin: { placeholder: "e.g. Teacher, Lagos" } },
    { name: "photo", type: "upload", relationTo: "media", admin: { description: "Optional adult photo only. Never upload a child's photo." } },
    { name: "consentConfirmed", type: "checkbox", required: true, defaultValue: false, admin: { position: "sidebar", description: "Required before publishing; retain consent records outside this field." } },
    { name: "sortOrder", type: "number", required: true, defaultValue: 0, min: 0, admin: { position: "sidebar" } },
  ],
};
