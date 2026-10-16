"use client";

import { useFormFields, useDocumentInfo } from "@payloadcms/ui";

function slugValue(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function PageSlugChangeWarning() {
  const { initialData, hasPublishedDoc } = useDocumentInfo();
  const currentSlug = useFormFields(([fields]) => slugValue(fields.slug?.value));
  const originalSlug = slugValue(initialData?.slug);
  if (!hasPublishedDoc || !originalSlug || !currentSlug || currentSlug === originalSlug) return null;

  return (
    <div className="field-type" role="alert">
      <p className="field-description">
        The old link will stop working when this change is saved: /{originalSlug} will become /{currentSlug}.
        Redirects are not enabled.
      </p>
    </div>
  );
}
