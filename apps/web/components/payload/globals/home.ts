import { APIError, type GlobalBeforeChangeHook, type GlobalBeforeValidateHook, type GlobalConfig } from "payload";
import { PageSectionsField } from "@/components/payload/blocks/page-sections";
import { derivePlainTextSections } from "@/components/payload/blocks/inline-lexical";
import { env } from "@/lib/env";
import { createPagePreviewToken } from "@/lib/page-preview";
import { hasRenderablePageHeading } from "@/components/payload/collections/page-validation";
import { withPageSectionLabels } from "@/components/payload/blocks/labels";

const deriveHomePlainText: GlobalBeforeValidateHook = ({ data }) => {
  if (data && Array.isArray(data.sections)) {
    data.sections = derivePlainTextSections(data.sections);
  }
  return data;
};

const requireHomeHeading: GlobalBeforeChangeHook = ({ data, originalDoc }) => {
  if (Array.isArray(data.sections)) data.sections = withPageSectionLabels(data.sections);
  if (data._status !== "published" && originalDoc?._status !== "published") return data;
  const sections = data.sections ?? originalDoc?.sections;
  if (!hasRenderablePageHeading(sections)) {
    throw new APIError("Add a Hero or another section with a heading before publishing Home.", 400);
  }
  return data;
};

export const Home: GlobalConfig = {
  slug: "home",
  label: "Home (old sections, hidden)",
  versions: { drafts: { autosave: false } },
  hooks: { beforeValidate: [deriveHomePlainText], beforeChange: [requireHomeHeading] },
  admin: {
    group: "Content Manager",
    // Replaced by the new Home screen (globals/home-page.ts, slug "homePage").
    // Hidden, not deleted: its saved sections stay in the database.
    hidden: true,
    preview: (_data, { req }) => {
      const userId = req.user?.id;
      if (typeof userId !== "number") return null;
      const preview = new URL("/api/preview", env.NEXT_PUBLIC_SERVER_URL);
      preview.searchParams.set("token", createPagePreviewToken("home", userId, env.PREVIEW_SECRET));
      return preview.toString();
    },
    livePreview: {
      url: ({ req }) => {
        const userId = req.user?.id;
        if (typeof userId !== "number") return null;
        const preview = new URL("/api/preview", env.NEXT_PUBLIC_SERVER_URL);
        preview.searchParams.set("token", createPagePreviewToken("home", userId, env.PREVIEW_SECRET));
        return preview.toString();
      },
    },
    components: {
      elements: {
        beforeDocumentControls: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
      },
    },
  },
  fields: [
    PageSectionsField,
    {
      name: "seo",
      type: "group",
      label: "SEO",
      admin: { position: "sidebar" },
      fields: [
        { name: "metaTitle", type: "text", maxLength: 60, admin: { placeholder: "TerraLearn | Stories for a brighter future" } },
        { name: "metaDescription", type: "textarea", maxLength: 160, admin: { placeholder: "A short summary of TerraLearn for search and social previews." } },
        { name: "shareImage", type: "upload", relationTo: "media" },
      ],
    },
    {
      name: "seoPreview",
      type: "ui",
      label: "Search preview",
      admin: {
        position: "sidebar",
        components: { Field: "@/components/admin/page-seo-preview#PageSEOPreview" },
      },
    },
    {
      name: "seoHealth",
      type: "ui",
      label: "SEO health",
      admin: {
        position: "sidebar",
        components: { Field: "@/components/admin/page-seo-health#PageSEOHealth" },
      },
    },
  ],
};
