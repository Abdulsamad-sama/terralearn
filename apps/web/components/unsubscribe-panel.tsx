"use client";

import { useState } from "react";
import Link from "next/link";
import { EMAIL_TYPE_LABELS, type EmailType } from "@/lib/email/types";
import { tactileButton } from "@/components/pages/site-wide/button-styles";

interface UnsubscribePanelProps {
  token: string;
  email: string;
  emailType: EmailType;
}

type Status =
  | { kind: "idle" }
  | { kind: "submitting"; scope: "type" | "all" }
  | { kind: "done"; scope: "type" | "all" }
  | { kind: "error"; message: string };

export function UnsubscribePanel({ token, email, emailType }: UnsubscribePanelProps) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const typeLabel = EMAIL_TYPE_LABELS[emailType];

  async function handleUnsubscribe(scope: "type" | "all") {
    setStatus({ kind: "submitting", scope });
    try {
      const res = await fetch("/api/email/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, scope }),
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
        <h1 className="font-serif text-3xl font-bold text-tl-ink">You&apos;re unsubscribed</h1>
        <p className="text-base text-tl-ink-2">
          {status.scope === "all"
            ? `We won't send any more broadcast emails to ${email}.`
            : `We won't send ${typeLabel.toLowerCase()} emails to ${email} anymore.`}
        </p>
        <p className="text-sm text-tl-ink-3">
          Account and security emails (such as password resets or sign-in alerts) are not affected.
          If you change your mind later, you can sign up again anytime.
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
          onClick={() => handleUnsubscribe("type")}
          className={tactileButton({ tone: "orange" })}
        >
          {status.kind === "submitting" && status.scope === "type"
            ? "Updating…"
            : `Unsubscribe from ${typeLabel}`}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => handleUnsubscribe("all")}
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

