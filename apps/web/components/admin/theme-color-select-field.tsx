"use client";

import * as React from "react";
import { FieldDescription, FieldError, FieldLabel, useField } from "@payloadcms/ui";
import type { TextFieldClientProps } from "payload";
import {
  DEFAULT_COLOUR_SCHEME,
  listThemeColourOptions,
  resolveColourScheme,
  type ThemeColourOption,
} from "@/lib/design/colour-scheme";

export function ThemeColorSelectField(props: TextFieldClientProps) {
  const { field, path, readOnly } = props;
  const { value, setValue } = useField<string>({ path: path ?? field.name });
  const [options, setOptions] = React.useState<ThemeColourOption[]>(() =>
    listThemeColourOptions(DEFAULT_COLOUR_SCHEME),
  );
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    fetch("/api/globals/siteSettings?depth=0", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        const scheme = resolveColourScheme(data.colourScheme);
        setOptions(listThemeColourOptions(scheme));
      })
      .catch(() => {
        // Keep default colour scheme options on network failure
      });
    return () => {
      active = false;
    };
  }, []);

  const selected = options.find((opt) => opt.key === value) ?? null;

  return (
    <div className="field-type select" style={{ marginBottom: "1rem", position: "relative" }}>
      <FieldLabel
        htmlFor={`field-${path ?? field.name}`}
        label={field.label}
        required={field.required}
      />
      <button
        id={`field-${path ?? field.name}`}
        type="button"
        disabled={readOnly}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
          padding: "0.5rem 0.75rem",
          marginTop: "0.25rem",
          border: "1px solid var(--theme-elevation-250)",
          borderRadius: "var(--style-radius-s)",
          background: "var(--theme-input-bg)",
          color: "var(--theme-text)",
          cursor: readOnly ? "not-allowed" : "pointer",
          textAlign: "left",
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          {selected ? (
            <>
              <span
                aria-hidden="true"
                style={{
                  width: "1rem",
                  height: "1rem",
                  borderRadius: "999px",
                  backgroundColor: selected.hex,
                  border: "1px solid rgba(0,0,0,0.2)",
                  flexShrink: 0,
                }}
              />
              <span>{selected.label}</span>
              <span style={{ opacity: 0.65, fontSize: "0.8125rem", fontFamily: "var(--font-mono)" }}>
                {selected.hex}
              </span>
            </>
          ) : (
            <span style={{ opacity: 0.65 }}>Select a theme colour...</span>
          )}
        </span>
        <span aria-hidden="true" style={{ fontSize: "0.75rem", opacity: 0.7 }}>
          {open ? "▲" : "▼"}
        </span>
      </button>

      {open && !readOnly ? (
        <ul
          role="listbox"
          style={{
            position: "absolute",
            zIndex: 30,
            left: 0,
            right: 0,
            marginTop: "0.25rem",
            padding: "0.25rem",
            listStyle: "none",
            maxHeight: "15rem",
            overflowY: "auto",
            border: "1px solid var(--theme-elevation-250)",
            borderRadius: "var(--style-radius-s)",
            background: "var(--theme-elevation-0)",
            boxShadow: "0 8px 24px rgba(0, 0, 0, 0.12)",
          }}
        >
          {options.map((opt) => {
            const isSelected = opt.key === value;
            return (
              <li key={opt.key} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    setValue(opt.key);
                    setOpen(false);
                  }}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.625rem",
                    padding: "0.5rem 0.625rem",
                    border: "none",
                    borderRadius: "var(--style-radius-s)",
                    background: isSelected ? "var(--theme-elevation-100)" : "transparent",
                    color: "var(--theme-text)",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: "1.125rem",
                      height: "1.125rem",
                      borderRadius: "999px",
                      backgroundColor: opt.hex,
                      border: "1px solid rgba(0,0,0,0.2)",
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ flex: 1 }}>
                    <span style={{ display: "block", fontWeight: isSelected ? 600 : 400 }}>
                      {opt.label}
                    </span>
                    {opt.description ? (
                      <span style={{ display: "block", fontSize: "0.75rem", opacity: 0.7 }}>
                        {opt.description}
                      </span>
                    ) : null}
                  </span>
                  <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-mono)", opacity: 0.7 }}>
                    {opt.hex}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      <FieldError path={path ?? field.name} />
      <FieldDescription description={field.admin?.description} path={path ?? field.name} />
    </div>
  );
}

