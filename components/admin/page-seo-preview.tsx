"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useFormFields } from "@payloadcms/ui";

function fieldText(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function PageSEOPreview() {
  const host = useSyncExternalStore(() => () => undefined, () => window.location.host, () => "");
  const pathname = usePathname();
  const values = useFormFields(([fields]) => ({
    title: fieldText(fields.title?.value),
    slug: fieldText(fields.slug?.value),
    metaTitle: fieldText(fields["seo.metaTitle"]?.value),
    metaDescription: fieldText(fields["seo.metaDescription"]?.value),
  }));
  const isHome = pathname.endsWith("/globals/home");
  const title = values.metaTitle || values.title || (isHome ? "TerraLearn" : "Page title");
  const description = values.metaDescription || "Add a search description to help readers understand this page.";
  const href = isHome ? "/" : values.slug ? `/${values.slug}` : "/your-page-slug";

  return (
    <div className="field-type">
      <div className="field-label">Search result preview</div>
      <div className="payload-seo-preview">
        <p className="payload-seo-preview__url">{host}{href}</p>
        <p className="payload-seo-preview__title">{title}</p>
        <p className="payload-seo-preview__description">{description}</p>
      </div>
      <p className="field-description">Title: {values.metaTitle.length}/60 · Description: {values.metaDescription.length}/160</p>
    </div>
  );
}
