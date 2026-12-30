"use client";

import { useState } from "react";
import Link from "next/link";
import { EMAIL_TYPES, EMAIL_TYPE_LABELS, type EmailType } from "@/lib/email/types";
import { tactileButton } from "@/components/pages/site-wide/button-styles";

interface UnsubscribePanelProps {
  token: string;
  email: string;
  emailType: EmailType;
  manageMode?: boolean;
  initialPreferences?: Record<EmailType, boolean>;
}

type Status =
  | { kind: "idle" }
  | { kind: "submitting"; scope: "type" | "all" | "save" }
  | { kind: "done"; scope: "type" | "all" | "save" }
  | { kind: "error"; message: string };

export function UnsubscribePanel({
  token,
  email,
  emailType,
  manageMode = false,
  initialPreferences,
}: UnsubscribePanelProps) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [selected, setSelected] = useState<Record<EmailType, boolean>>(
    initialPreferences ?? {
      newsletter: false,
      launch: false,
      pricing: false,
      announcements: false,
    },
  );
  const typeLabel = EMAIL_TYPE_LABELS[emailType];

  async function submitAction(scope: "type" | "all" | "save") {
    setStatus({ kind: "submitting", scope });
    const types = EMAIL_TYPES.filter((type) => selected[type]);
    try {
      const res = await fetch("/api/email/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          scope,
          ...(scope === "save" ? { types } : {}),
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!res.ok || !data?.ok) {
        setStatus({
          kind: "error",
          message: data?.error ?? "Could not update your preferences. Please try again.",
        });
        return;
      }
      setStatus({ kind: "done", scope });
    } catch {
      setStatus({
        kind: "error",
        message: "Could not reach the server. Please try again.",
      });
    }
  }

  if (status.kind === "done") {
    return (
      <div role="status" aria-live="polite" className="space-y-4">
        <h1 className="font-serif text-3xl font-bold text-tl-ink">
          {status.scope === "save" ? "Preferences saved" : "You're unsubscribed"}
        </h1>
        <p className="text-base text-tl-ink-2">
          {status.scope === "save"
            ? `Your email preferences for ${email} have been updated.`
            : status.scope === "all"
              ? `We won't send any more broadcast emails to ${email}.`
              : `We won't send ${typeLabel.toLowerCase()} emails to ${email} anymore.`}
        </p>
        <p className="text-sm text-tl-ink-3">
          Account and policy notices are not affected. If you change your mind later, you can sign up again anytime.
        </p>
        <div className="pt-2">
          <Link href="/" className={tactileButton({ tone: "primary" })}>
            Back to TerraLearn
          </Link>
        </div>
      </div>
    );
  }

  const busy = status.kind === "submitting";

  if (manageMode) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="font-serif text-3xl font-bold text-tl-ink">Email settings</h1>
          <p className="text-base text-tl-ink-2">
            Choose the emails you want for <strong className="font-semibold text-tl-ink">{email}</strong>.
            Account and policy notices are always sent to account holders.
          </p>
        </div>

        {status.kind === "error" ? (
          <p role="alert" className="rounded-xl border border-tl-rust/30 bg-red-50 px-4 py-3 text-sm font-medium text-tl-rust">
            {status.message}
          </p>
        ) : null}

        <fieldset className="space-y-3">
          <legend className="sr-only">Email types</legend>
          {EMAIL_TYPES.map((type) => (
            <label
              key={type}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-tl-ink/15 px-4 py-2.5 text-sm font-semibold text-tl-ink hover:bg-tl-surface"
            >
              <input
                type="checkbox"
                checked={selected[type]}
                disabled={busy}
                onChange={(e) =>
                  setSelected((prev) => ({ ...prev, [type]: e.target.checked }))
                }
                className="h-4 w-4 accent-tl-blue"
              />
              <span>{EMAIL_TYPE_LABELS[type]}</span>
            </label>
          ))}
        </fieldset>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            disabled={busy}
            onClick={() => submitAction("save")}
            className={tactileButton({ tone: "orange" })}
          >
            {status.kind === "submitting" && status.scope === "save" ? "Saving…" : "Save preferences"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => submitAction("all")}
            className="inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-tl-ink/20 bg-white px-5 py-3 text-sm font-bold text-tl-ink transition-colors hover:bg-tl-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tl-blue disabled:opacity-50"
          >
            {status.kind === "submitting" && status.scope === "all"
              ? "Updating…"
              : "Unsubscribe from all"}
          </button>
        </div>

        <p className="text-xs text-tl-ink-3">
          Read our <Link href="/privacy" className="underline hover:text-tl-ink">Privacy Policy</Link> to learn how we handle your email address.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-serif text-3xl font-bold text-tl-ink">Manage email preferences</h1>
        <p className="text-base text-tl-ink-2">
          Confirm below to unsubscribe <strong className="font-semibold text-tl-ink">{email}</strong>.
          Nothing changes until you press a button.
        </p>
      </div>

      {status.kind === "error" ? (
        <p role="alert" className="rounded-xl border border-tl-rust/30 bg-red-50 px-4 py-3 text-sm font-medium text-tl-rust">
          {status.message}
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          disabled={busy}
          onClick={() => submitAction("type")}
          className={tactileButton({ tone: "orange" })}
        >
          {status.kind === "submitting" && status.scope === "type"
            ? "Updating…"
            : `Unsubscribe from ${typeLabel}`}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => submitAction("all")}
          className="inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-tl-ink/20 bg-white px-5 py-3 text-sm font-bold text-tl-ink transition-colors hover:bg-tl-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tl-blue disabled:opacity-50"
        >
          {status.kind === "submitting" && status.scope === "all"
            ? "Updating…"
            : "Unsubscribe from all emails"}
        </button>
      </div>

      <p className="text-xs text-tl-ink-3">
        Read our <Link href="/privacy" className="underline hover:text-tl-ink">Privacy Policy</Link> to learn how we handle your email address.
      </p>
    </div>
  );
}
