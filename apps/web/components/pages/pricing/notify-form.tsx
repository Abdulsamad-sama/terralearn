"use client";

import Link from "next/link";
import { useActionState } from "react";
import { joinWaitlistSimple } from "@/actions/conversion";
import { tactileButton } from "@/components/pages/site-wide/button-styles";

type FormState = { status: "idle" | "done" } | { status: "error"; message: string };

/** Saves the email to /admin → Waitlist, marked "pricing". Someone already on the list is told they're on it. */
async function submit(_previous: FormState, formData: FormData): Promise<FormState> {
  const email = formData.get("email");
  const result = await joinWaitlistSimple({ email: typeof email === "string" ? email : "", source: "pricing" });
  if (result.ok || result.error.code === "DUPLICATE_ENTRY") return { status: "done" };
  const message =
    result.error.code === "VALIDATION_ERROR" ? "Please enter a valid email address." : result.error.message;
  return { status: "error", message };
}

/** PRICING › 3. The email box: email and button side by side (stacked on phones). */
export function NotifyForm({
  placeholder,
  buttonLabel,
  successMessage,
}: {
  placeholder: string;
  buttonLabel: string;
  successMessage: string;
}) {
  const [state, action, pending] = useActionState(submit, { status: "idle" });

  if (state.status === "done") {
    return (
      <p role="status" className="mx-auto mt-9 max-w-lg rounded-2xl bg-tl-success-tint px-5 py-4 font-extrabold text-tl-success-text">
        {successMessage}
      </p>
    );
  }

  return (
    <form action={action} className="mx-auto mt-9 max-w-lg">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="pricing-email" className="sr-only">
          Email address
        </label>
        <input
          id="pricing-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder={placeholder}
          aria-invalid={state.status === "error" ? true : undefined}
          aria-describedby={state.status === "error" ? "pricing-email-error" : undefined}
          className="min-h-13 flex-1 rounded-xl border-2 border-tl-blue/25 bg-white px-4 text-lg font-semibold text-tl-ink placeholder:text-tl-ink-3 focus:border-tl-blue focus:ring-4 focus:ring-tl-blue/25 focus:outline-none"
        />
        <button type="submit" disabled={pending} className={tactileButton({ tone: "orange" })}>
          {pending ? "Sending…" : buttonLabel}
        </button>
      </div>
      {state.status === "error" ? (
        <p id="pricing-email-error" role="alert" className="mt-3 text-sm font-bold text-tl-rust">
          {state.message}
        </p>
      ) : null}
      <p className="mt-3 text-xs text-tl-ink-3">
        We&apos;ll send you launch updates, advance notice before paid features start, and pricing offers. Unsubscribe anytime.{" "}
        <Link href="/privacy" className="underline hover:text-tl-ink">
          Privacy Policy
        </Link>
      </p>
    </form>
  );
}
