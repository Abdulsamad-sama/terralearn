import { APIError, slugField, type CollectionBeforeChangeHook, type CollectionBeforeValidateHook, type CollectionConfig } from "payload";
import { detectPolicyChange, sendPolicyNotice } from "@/lib/email/policy";
import { env } from "@/lib/env";
import { slugify as slugifyText } from "@/lib/validations/slug";
import { uniqueCopySlug, validatePageSlugValue, hasRenderablePageHeading } from "@/components/payload/collections/page-validation";
import { withPageSectionLabels } from "@/components/payload/blocks/labels";
import { createPagePreviewToken } from "@/lib/page-preview";
import { PageSectionsField } from "@/components/payload/blocks/page-sections";
import { derivePlainTextSections } from "@/components/payload/blocks/inline-lexical";
import type { Page } from "@/payload-types";

export const validatePageSlug: CollectionBeforeValidateHook<Page> = async ({ data, operation, originalDoc, req }) => {
  if (!data) return data;
  if (Array.isArray(data.sections)) {
    data.sections = derivePlainTextSections(data.sections);
  }
  let slug = data.slug ?? originalDoc?.slug;
  if (operation === "create" && originalDoc && originalDoc.slug && !data.slug) {
    const sourceSlug = originalDoc.slug;
    if (typeof sourceSlug !== "string") throw new APIError("The source page has no valid slug to duplicate.", 400);
    const matchingPages = await req.payload.find({
      collection: "pages",
      where: { slug: { like: `${sourceSlug}%` } },
      depth: 0,
      limit: 1000,
      overrideAccess: true,
      req,
    });
    slug = uniqueCopySlug(sourceSlug, new Set(matchingPages.docs.map((page) => page.slug)));
    data.slug = slug;
    data.generateSlug = false;
    data._status = "draft";
  }
  if (typeof slug !== "string") return data;
  const result = validatePageSlugValue(slug);
  if (result !== true) throw new APIError(result, 400);
  return data;
};

export const requirePageHeading: CollectionBeforeChangeHook<Page> = ({ data, originalDoc }) => {
  if (data.sections) data.sections = withPageSectionLabels(data.sections);
  if ((data._status ?? originalDoc?._status) !== "published") return data;
  const sections = data.sections ?? originalDoc?.sections;
  if (!hasRenderablePageHeading(sections)) {
    throw new APIError("Add a Hero or another section with a heading before publishing.", 400);
  }
  return data;
};

async function uniquePageSlug({ data, req, valueToSlugify }: { data: Page; req: Parameters<CollectionBeforeValidateHook<Page>>[0]["req"]; valueToSlugify?: unknown }) {
  const base = slugifyText(typeof valueToSlugify === "string" ? valueToSlugify : data.title) || "page";
  const currentId = data.id;
  const existing = await req.payload.find({
    collection: "pages",
    where: {
      and: [
        { slug: { like: `${base}%` } },
        ...(typeof currentId === "number" ? [{ id: { not_equals: currentId } }] : []),
      ],
    },
    depth: 0,
    limit: 1000,
    overrideAccess: true,
    req,
  });
  return uniqueCopySlug(base, new Set(existing.docs.map((page) => page.slug)));
}

export const Pages: CollectionConfig = {
  slug: "pages",
  labels: { singular: "Page", plural: "Pages" },
  defaultSort: "-updatedAt",
  admin: {
    group: "Content Manager",
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "_status", "updatedAt"],
    listSearchableFields: ["title", "slug"],
    pagination: { defaultLimit: 20, limits: [10, 20, 50] },
    description: "Build public pages from approved, accessible sections.",
    preview: (data, { req }) => {
      const slug = typeof data.slug === "string" ? data.slug : "";
      const userId = req.user?.id;
      if (!slug || typeof userId !== "number") return null;
      const preview = new URL("/api/preview", env.NEXT_PUBLIC_SERVER_URL);
      preview.searchParams.set("token", createPagePreviewToken(slug, userId, env.PREVIEW_SECRET));
      return preview.toString();
    },
    livePreview: {
      url: async ({ data, req }) => {
        const slug = typeof data.slug === "string" ? data.slug : "";
        const userId = req.user?.id;
        if (!slug || typeof userId !== "number") return null;
        const preview = new URL("/api/preview", env.NEXT_PUBLIC_SERVER_URL);
        preview.searchParams.set("token", createPagePreviewToken(slug, userId, env.PREVIEW_SECRET));
        return preview.toString();
      },
      openByDefault: false,
    },
  },
  versions: { drafts: { autosave: false, validate: true } },
  hooks: {
    beforeChange: [requirePageHeading, detectPolicyChange],
    afterChange: [sendPolicyNotice],
    beforeValidate: [validatePageSlug],
  },
  fields: [
    {
      name: "skipPolicyEmail",
      label: "Minor edit: do not email anyone",
      type: "checkbox",
      defaultValue: false,
      admin: {
        position: "sidebar",
        description: "Publishing a change to Privacy or Terms emails everyone. Tick this for typo fixes.",
        condition: (data) => data?.slug === "privacy" || data?.slug === "terms",
      },
    },
    { name: "title", type: "text", required: true, maxLength: 120, admin: { placeholder: "e.g. About TerraLearn" } },
    slugField({
      position: "main",
      slugify: uniquePageSlug,
      overrides: (field) => ({
        ...field,
        admin: {
          ...field.admin,
          description: "This becomes the public URL. Once published, changing it breaks the old link (redirects are not enabled).",
        },
      }),
    }),
    {
      name: "slugChangeWarning",
      type: "ui",
      admin: {
        position: "main",
        components: { Field: "@/components/admin/page-slug-change-warning#PageSlugChangeWarning" },
      },
    },
    PageSectionsField,
    {
      name: "seo",
      type: "group",
      label: "SEO",
      admin: { position: "sidebar" },
      fields: [
        { name: "metaTitle", type: "text", maxLength: 60, admin: { description: "Recommended: 30–60 characters.", placeholder: "About TerraLearn | Stories for change" } },
        { name: "metaDescription", type: "textarea", maxLength: 160, admin: { description: "Recommended: 70–160 characters.", placeholder: "A short summary for search and social previews." } },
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
