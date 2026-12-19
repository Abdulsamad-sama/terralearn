"use client";

import { useState } from "react";
import { EyeIcon } from "../icons";

export function PasswordField({
  id,
  label,
  autoComplete,
  hint,
  minLength,
}: {
  id: string;
  label: string;
  autoComplete: "current-password" | "new-password";
  hint?: string;
  minLength?: number;
}) {
  const [shown, setShown] = useState(false);
  return (
    <div>
      <label className="l" htmlFor={id}>{label}</label>
      <div className="in">
        <input
          id={id}
          name={id}
          type={shown ? "text" : "password"}
          autoComplete={autoComplete}
          minLength={minLength}
          required
          aria-describedby={hint ? `${id}-hint` : undefined}
        />
        <button
          type="button"
          className="eye"
          aria-label={shown ? "Hide password" : "Show password"}
          aria-pressed={shown}
          onClick={() => setShown((s) => !s)}
        >
          <EyeIcon />
        </button>
      </div>
      {hint ? <p className="hint" id={`${id}-hint`}>{hint}</p> : null}
    </div>
  );
}

export function TextField({
  id,
  label,
  type = "text",
  autoComplete,
  placeholder,
  defaultValue,
  readOnly,
  required = true,
}: {
  id: string;
  label: string;
  type?: "text" | "email";
  autoComplete?: string;
  placeholder?: string;
  defaultValue?: string;
  readOnly?: boolean;
  required?: boolean;
}) {
  return (
    <div>
      <label className="l" htmlFor={id}>{label}</label>
      <div className="in">
        <input
          id={id}
          name={id}
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          defaultValue={defaultValue}
          readOnly={readOnly}
          required={required}
        />
      </div>
    </div>
  );
}
