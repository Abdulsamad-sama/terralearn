"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { joinSchoolAction } from "@/lib/actions/onboarding";
import { field } from "../forms/form-values";
import { TextField } from "../forms/password-field";

/** Lets a teacher without a school enter the invite code their school sent. */
export function JoinSchoolForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const result = await joinSchoolAction({ code: field(e.currentTarget, "code") });
    setBusy(false);
    if (!result.ok) return setError(result.message);
    router.refresh();
  }

  return (
    <form className="f joinform" onSubmit={submit}>
      {error ? <p className="alert" role="alert">{error}</p> : null}
      <TextField id="code" label="Invite code" autoComplete="off" />
      <button type="submit" className="btn pri" disabled={busy}>{busy ? "Joining…" : "Join my school"}</button>
    </form>
  );
}
