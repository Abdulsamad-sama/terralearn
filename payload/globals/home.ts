import type { GlobalConfig } from "payload";
import { PageSectionsField } from "@/payload/blocks/page-sections";
import { env } from "@/lib/env";
import { createPagePreviewToken } from "@/lib/page-preview";

export const Home: GlobalConfig = {
  slug: "home",
  label: "Home",
  versions: { drafts: { autosave: false } },
  admin: {
    group: "Content Manager",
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
  ],
};
