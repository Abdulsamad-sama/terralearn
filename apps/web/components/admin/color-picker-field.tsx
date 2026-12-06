"use client";

import * as React from "react";
import { FieldDescription, FieldError, FieldLabel, useField } from "@payloadcms/ui";
import type { TextFieldClientProps } from "payload";
import { isValidHexColor, normalizeHexColor } from "@/lib/design/colour-scheme";

export function ColorPickerField(props: TextFieldClientProps) {
  const { field, path, readOnly } = props;
  const { value, setValue, showError } = useField<string>({ path: path ?? field.name });

  const currentHex = typeof value === "string" ? value : "";
  const validHex = normalizeHexColor(currentHex);
  const pickerHex = validHex && validHex.length === 7 ? validHex : "#234b38";

  const handlePickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
  };

  const isInvalid = currentHex.trim().length > 0 && !isValidHexColor(currentHex);

  return (
    <div className="field-type text" style={{ marginBottom: "1rem" }}>
      <FieldLabel
        htmlFor={`field-${path ?? field.name}`}
        label={field.label}
        required={field.required}
      />
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.25rem" }}>
        <input
          type="color"
          aria-label={`${typeof field.label === "string" ? field.label : "Colour"} picker`}
          value={pickerHex}
          onChange={handlePickerChange}
          disabled={readOnly}
          style={{
            width: "2.5rem",
            height: "2.5rem",
            padding: "0.125rem",
            border: "1px solid var(--theme-elevation-250)",
            borderRadius: "var(--style-radius-s)",
            background: "var(--theme-input-bg)",
            cursor: readOnly ? "not-allowed" : "pointer",
          }}
        />
        <input
          id={`field-${path ?? field.name}`}
          type="text"
          value={currentHex}
          onChange={handleTextChange}
          placeholder={typeof field.admin?.placeholder === "string" ? field.admin.placeholder : "#234b38"}
          disabled={readOnly}
          style={{
            flex: 1,
            height: "2.5rem",
            padding: "0 0.75rem",
            border: `1px solid ${isInvalid || showError ? "var(--theme-error-500)" : "var(--theme-elevation-250)"}`,
            borderRadius: "var(--style-radius-s)",
            background: "var(--theme-input-bg)",
            color: "var(--theme-text)",
            fontFamily: "var(--font-mono)",
            fontSize: "0.875rem",
          }}
        />
        {!field.required && currentHex && !readOnly ? (
          <button
            type="button"
            onClick={() => setValue("")}
            style={{
              height: "2.5rem",
              padding: "0 0.75rem",
              border: "1px solid var(--theme-elevation-250)",
              borderRadius: "var(--style-radius-s)",
              background: "transparent",
              color: "var(--theme-text)",
              fontSize: "0.8125rem",
              cursor: "pointer",
            }}
          >
            Clear
          </button>
        ) : null}
      </div>
      {isInvalid ? (
        <p style={{ color: "var(--theme-error-500)", fontSize: "0.8125rem", marginTop: "0.25rem" }}>
          Enter a valid HEX colour (e.g. #234b38).
        </p>
      ) : null}
      <FieldError path={path ?? field.name} />
      <FieldDescription description={field.admin?.description} path={path ?? field.name} />
    </div>
  );
}
