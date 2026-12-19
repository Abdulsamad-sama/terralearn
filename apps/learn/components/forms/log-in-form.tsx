"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-messages";
import { GoogleButton } from "./google-button";
import { PasswordField, TextField } from "./password-field";
import { field, rawField } from "./form-values";

/** Parents, teachers and organisation staff log in with email and password. */
export function LogInForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setError("");
    const remember = form.elements.namedItem("remember");
    const { error: err } = await authClient.signIn.email({
      email: field(form, "email"),
      password: rawField(form, "password"),
      rememberMe: remember instanceof HTMLInputElement ? remember.checked : true,
    });
    if (err) {
      setError(authErrorMessage(err));
      setBusy(false);
      return;
    }
    router.replace("/");
    router.refresh();
  }

  return (
    <>
      <form className="f" onSubmit={submit}>
        {googleEnabled ? (
          <>
            <GoogleButton callbackURL="/" />
            <p className="or">or</p>
          </>
        ) : null}
        {error ? <p className="alert" role="alert">{error}</p> : null}
        <TextField id="email" label="Email address" type="email" autoComplete="username" placeholder="you@example.com" />
        <PasswordField id="password" label="Password" autoComplete="current-password" />
        <div className="between">
          <label className="check">
            <input type="checkbox" name="remember" defaultChecked /> <span>Keep me logged in</span>
          </label>
          <Link href="/forgot-password">Forgot password?</Link>
        </div>
        <button type="submit" className="btn pri wide" disabled={busy}>
          {busy ? "Logging in…" : "Log in"}
        </button>
      </form>
      <p className="alt">
        New to TerraLearn? <Link href="/sign-up">Sign up</Link>
      </p>
    </>
  );
}

/** Children log in with the learner code and password from their parent or teacher. */
export function LearnerLogInForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setError("");
    const { error: err } = await authClient.signIn.username({
      username: field(form, "code").toLowerCase(),
      password: rawField(form, "password"),
    });
    if (err) {
      setError(authErrorMessage(err));
      setBusy(false);
      return;
    }
    router.replace("/");
    router.refresh();
  }

  return (
    <form className="f" onSubmit={submit}>
      {error ? <p className="alert" role="alert">{error}</p> : null}
      <TextField id="code" label="Learner code" autoComplete="username" placeholder="TL-XXXXXX" />
      <PasswordField id="password" label="Password" autoComplete="current-password" />
      <button type="submit" className="btn org wide" disabled={busy}>
        {busy ? "Opening…" : "Let’s learn!"}
      </button>
    </form>
  );
}
