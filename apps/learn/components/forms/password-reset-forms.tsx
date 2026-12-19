"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-messages";
import { field, rawField } from "./form-values";
import { PasswordField, TextField } from "./password-field";

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = field(e.currentTarget, "email");
    setBusy(true);
    setError("");
    const { error: err } = await authClient.requestPasswordReset({ email, redirectTo: "/reset-password" });
    setBusy(false);
    if (err) {
      setError(authErrorMessage(err));
      return;
    }
    setSentTo(email);
  }

  if (sentTo) {
    return (
      <>
        <p className="ok" role="status">
          If <b>{sentTo}</b> has a TerraLearn account, we’ve sent a link to choose a new password. It works for 1 hour.
        </p>
        <p className="alt">
          <Link href="/log-in">Back to log in</Link>
        </p>
      </>
    );
  }

  return (
    <form className="f" onSubmit={submit}>
      {error ? <p className="alert" role="alert">{error}</p> : null}
      <TextField id="email" label="Email address" type="email" autoComplete="email" placeholder="you@example.com" />
      <button type="submit" className="btn pri wide" disabled={busy}>
        {busy ? "Sending…" : "Send reset link"}
      </button>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const password = rawField(form, "password");
    if (password !== rawField(form, "confirm")) {
      setError("The two passwords don’t match.");
      return;
    }
    setBusy(true);
    setError("");
    const { error: err } = await authClient.resetPassword({ newPassword: password, token });
    setBusy(false);
    if (err) {
      setError(authErrorMessage(err));
      return;
    }
    setDone(true);
  }

  if (!token) {
    return (
      <p className="alert" role="alert">
        This link is missing its code. <Link href="/forgot-password">Ask for a new link</Link>.
      </p>
    );
  }
  if (done) {
    return (
      <>
        <p className="ok" role="status">Your password has been changed.</p>
        <Link className="btn pri wide mt" href="/log-in">Log in</Link>
      </>
    );
  }
  return (
    <form className="f" onSubmit={submit}>
      {error ? <p className="alert" role="alert">{error}</p> : null}
      <PasswordField id="password" label="New password" autoComplete="new-password" minLength={8} hint="At least 8 characters." />
      <PasswordField id="confirm" label="Type it again" autoComplete="new-password" minLength={8} />
      <button type="submit" className="btn pri wide" disabled={busy}>
        {busy ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}
