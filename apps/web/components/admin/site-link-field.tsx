"use client";

import * as React from "react";
import { FieldDescription, FieldError, FieldLabel, useField } from "@payloadcms/ui";
import type { TextFieldClientProps } from "payload";
import { DESIGNED_PAGE_LINKS, type SiteLinkOption } from "@/lib/site-links";

/**
 * A link box with a "Choose a page" list above it. Choosing a page fills
 * in its address; for another website, type the https:// address instead.
 * The list holds the designed pages (Home, About Us, …) and every entry
 * in /admin → Pages.
 */

const OTHER = "__other__";

let cmsPagesRequest: Promise<SiteLinkOption[]> | null = null;

/** Entries in /admin → Pages, fetched once per admin screen. */
function loadCmsPages(): Promise<SiteLinkOption[]> {
  cmsPagesRequest ??= fetch("/api/pages?depth=0&limit=200&sort=title&select[title]=true&select[slug]=true", {
    credentials: "include",
  })
    .then((response) => (response.ok ? response.json() : { docs: [] }))
    .then((data: { docs?: { title?: string | null; slug?: string | null }[] }) =>
      (data.docs ?? [])
        .filter((doc) => doc.slug)
        .map((doc) => ({ label: doc.title || `/${doc.slug}`, url: `/${doc.slug}` })),
    )
    .catch(() => {
      cmsPagesRequest = null;
      return [];
    });
  return cmsPagesRequest;
}

function useCmsPages(): SiteLinkOption[] {
  const [pages, setPages] = React.useState<SiteLinkOption[]>([]);
  React.useEffect(() => {
    let active = true;
    void loadCmsPages().then((list) => {
      if (active) setPages(list);
    });
    return () => {
      active = false;
    };
  }, []);
  return pages;
}

const boxStyle: React.CSSProperties = {
  width: "100%",
  height: "2.5rem",
  padding: "0 0.75rem",
  borderRadius: "var(--style-radius-s)",
  background: "var(--theme-input-bg)",
  color: "var(--theme-text)",
  fontSize: "0.875rem",
};

export function SiteLinkField(props: TextFieldClientProps) {
  const { field, path: fieldPath, readOnly } = props;
  const path = fieldPath ?? field.name;
  const { value, setValue, showError } = useField<string>({ path });
  const cmsPages = useCmsPages();
  const [typing, setTyping] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const current = typeof value === "string" ? value : "";
  const designedUrls = new Set(DESIGNED_PAGE_LINKS.map((option) => option.url));
  const extraPages = cmsPages.filter((option) => !designedUrls.has(option.url));
  const known = [...DESIGNED_PAGE_LINKS, ...extraPages].some((option) => option.url === current.trim());
  const selected = known ? current.trim() : typing || current.trim() !== "" ? OTHER : "";
  const border = `1px solid ${showError ? "var(--theme-error-500)" : "var(--theme-elevation-250)"}`;

  return (
    <div className="field-type text" style={{ marginBottom: "1rem", flex: "1 1 auto" }}>
      <FieldLabel htmlFor={`field-${path}`} label={field.label} required={field.required} />
      <select
        aria-label={`${typeof field.label === "string" ? field.label : "Link"}: choose a page`}
        value={selected}
        disabled={readOnly}
        onChange={(event) => {
          const choice = event.target.value;
          if (choice === OTHER) {
            setTyping(true);
            if (known) setValue("");
            inputRef.current?.focus();
            return;
          }
          setTyping(false);
          setValue(choice);
        }}
        style={{ ...boxStyle, border, marginTop: "0.25rem", cursor: readOnly ? "not-allowed" : "pointer" }}
      >
        <option value="">Choose a page…</option>
        <optgroup label="Designed pages">
          {DESIGNED_PAGE_LINKS.map((option) => (
            <option key={option.url} value={option.url}>
              {option.label} ({option.url})
            </option>
          ))}
        </optgroup>
        {extraPages.length > 0 ? (
          <optgroup label="Pages">
            {extraPages.map((option) => (
              <option key={option.url} value={option.url}>
                {option.label} ({option.url})
              </option>
            ))}
          </optgroup>
        ) : null}
        <option value={OTHER}>Another website or address (type it below)</option>
      </select>
      <input
        ref={inputRef}
        id={`field-${path}`}
        type="text"
        value={current}
        disabled={readOnly}
        placeholder="https://…"
        onChange={(event) => setValue(event.target.value)}
        style={{ ...boxStyle, border, marginTop: "0.5rem" }}
      />
      <FieldError path={path} />
      <FieldDescription description={field.admin?.description} path={path} />
    </div>
  );
}
