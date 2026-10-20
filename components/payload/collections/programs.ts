import type { CollectionConfig } from "payload";
import { createProgramFields, validateProgramFields } from "@/components/payload/collections/program-fields";
import { collectionDeleteRevalidationHook, collectionRevalidationHook } from "@/components/payload/access/collection-policies";

function programCollection(slug: "announcements" | "events" | "campaigns" | "courses", label: string): CollectionConfig {
  return {
    slug,
    labels: { singular: label, plural: `${label}s` },
    admin: {
      group: "Content Manager",
      useAsTitle: "title",
      defaultColumns: ["title", "startsAt", "endsAt", "ctaUrl", "_status", "updatedAt"],
      listSearchableFields: ["title", "slug", "description"],
      components: {
        edit: {
          beforeDocumentControls: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
        },
      },
      description: `${label} content. External registration links must use HTTPS.`,
    },
    versions: { drafts: true },
    hooks: {
      beforeChange: [validateProgramFields],
      afterChange: [collectionRevalidationHook(slug)],
      afterDelete: [collectionDeleteRevalidationHook(slug)],
    },
    fields: createProgramFields(),
  };
}

export const Announcements = programCollection("announcements", "Announcement");
export const Events = programCollection("events", "Event");
export const Campaigns = programCollection("campaigns", "Campaign");
export const Courses = programCollection("courses", "Course");

export const CollectionDefinitions = [Announcements, Events, Campaigns, Courses] as const;
