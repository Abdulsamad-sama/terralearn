"use client";

import { useCallback, useEffect, useState } from "react";
import { useDocumentInfo, useFormModified } from "@payloadcms/ui";
import { EMAIL_TYPE_LABELS, isEmailType } from "@/lib/email/types";

interface PreviewPayload {
  id: number;
  emailType: string;
  subject: string;
  previewText: string;
  status: "draft" | "sending" | "sent" | "partly_failed" | "cancelled";
  recipientCount: number;
  canSend: boolean;
  html: string;
}

interface SendResponse {
  ok: boolean;
  status?: PreviewPayload["status"];
  recipientCount?: number;
  sentCount?: number;
  failedCount?: number;
  skippedCount?: number;
  remaining?: number;
  error?: string;
}

export function BroadcastControls() {
  const { id } = useDocumentInfo();
  const modified = useFormModified();
  const [info, setInfo] = useState<PreviewPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [sending, setSending] = useState(false);
  const [testing, setTesting] = useState(false);

  const loadInfo = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/broadcasts/${String(id)}/preview`, {
        credentials: "same-origin",
      });
      const data = (await res.json().catch(() => null)) as (PreviewPayload & { error?: string }) | null;
      if (!res.ok || !data || typeof data.html !== "string") {
        setError(data?.error ?? "Could not load broadcast preview.");
        return;
      }
      setInfo(data);
    } catch {
      setError("Could not reach the server to load broadcast details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void loadInfo();
    });
    return () => {
      active = false;
    };
  }, [loadInfo]);

  async function handleSendTest() {
    if (!id) return;
    setTesting(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/broadcasts/${String(id)}/test`, {
        method: "POST",
        credentials: "same-origin",
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; to?: string; error?: string } | null;
      if (!res.ok || !data?.ok) {
        setError(data?.error ?? "Could not send test email.");
        return;
      }
      setMessage(`Test email sent to ${data.to ?? "your email address"}.`);
    } catch {
      setError("Could not send test email.");
    } finally {
      setTesting(false);
    }
  }

  async function handleSendBroadcast() {
    if (!id) return;
    setSending(true);
    setShowConfirm(false);
    setError(null);
    setMessage(null);
    try {
      let keepGoing = true;
      while (keepGoing) {
        const res = await fetch(`/api/admin/broadcasts/${String(id)}/send`, {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        });
        const data = (await res.json().catch(() => null)) as SendResponse | null;
        if (!res.ok || !data?.ok) {
          setError(data?.error ?? "Broadcast send stopped with an error.");
          break;
        }
        setMessage(
          `Status: ${data.status} — Sent ${data.sentCount ?? 0} of ${data.recipientCount ?? 0}` +
            (data.failedCount ? `, ${data.failedCount} failed` : "") +
            (data.remaining ? ` (${data.remaining} remaining…)` : "."),
        );
        keepGoing = (data.remaining ?? 0) > 0 && data.status === "sending";
      }
      await loadInfo();
    } catch {
      setError("Connection interrupted while sending. Click Resume sending to continue safely without duplicates.");
    } finally {
      setSending(false);
    }
  }

  async function handleCancel() {
    if (!id) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/broadcasts/${String(id)}/send`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cancel: true }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!res.ok || !data?.ok) {
        setError(data?.error ?? "Could not cancel broadcast.");
        return;
      }
      setMessage("Broadcast cancelled.");
      await loadInfo();
    } catch {
      setError("Could not cancel broadcast.");
    } finally {
      setSending(false);
    }
  }

  if (!id) {
    return (
      <div style={{ padding: "1rem", border: "1px solid var(--theme-elevation-200)", borderRadius: "0.5rem", marginBottom: "1rem" }}>
        <strong>Save draft first</strong>
        <p style={{ margin: "0.25rem 0 0", color: "var(--theme-elevation-600)", fontSize: "0.875rem" }}>
          Save this broadcast as a draft to preview it, see the recipient count, send a test email, or send it.
        </p>
      </div>
    );
  }

  const typeLabel = info && isEmailType(info.emailType) ? EMAIL_TYPE_LABELS[info.emailType] : info?.emailType ?? "";
  const isSent = info?.status === "sent";
  const isCancelled = info?.status === "cancelled";
  const canResume = info?.status === "sending" || info?.status === "partly_failed";

  return (
    <div style={{ padding: "1rem", border: "1px solid var(--theme-elevation-200)", borderRadius: "0.75rem", background: "var(--theme-elevation-50)", marginBottom: "1.25rem", display: "grid", gap: "0.75rem" }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
        <div>
          <strong>Broadcast controls</strong>
          <p style={{ margin: "0.25rem 0 0", fontSize: "0.875rem", color: "var(--theme-elevation-600)" }}>
            {loading && !info
              ? "Loading audience count…"
              : info
                ? `Audience: ${typeLabel} · ${info.recipientCount} eligible recipient${info.recipientCount === 1 ? "" : "s"} · Status: ${info.status.replace("_", " ")}`
                : "Unavailable"}
          </p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          <button
            type="button"
            className="btn btn--style-secondary btn--size-small"
            onClick={() => void loadInfo()}
            disabled={loading || sending}
          >
            Refresh
          </button>
          <button
            type="button"
            className="btn btn--style-secondary btn--size-small"
            onClick={() => setShowPreview((prev) => !prev)}
            disabled={!info}
          >
            {showPreview ? "Hide preview" : "Preview"}
          </button>
          <button
            type="button"
            className="btn btn--style-secondary btn--size-small"
            onClick={() => void handleSendTest()}
            disabled={!info || testing || sending || modified}
          >
            {testing ? "Sending test…" : "Send test to myself"}
          </button>
          {info?.canSend && info.status === "draft" ? (
            <button
              type="button"
              className="btn btn--style-primary btn--size-small"
              onClick={() => setShowConfirm(true)}
              disabled={sending || info.recipientCount === 0 || modified}
            >
              Send broadcast
            </button>
          ) : null}
          {info?.canSend && canResume ? (
            <>
              <button
                type="button"
                className="btn btn--style-primary btn--size-small"
                onClick={() => void handleSendBroadcast()}
                disabled={sending}
              >
                {sending ? "Sending…" : "Resume sending"}
              </button>
              <button
                type="button"
                className="btn btn--style-secondary btn--size-small"
                onClick={() => void handleCancel()}
                disabled={sending}
              >
                Cancel
              </button>
            </>
          ) : null}
        </div>
      </div>

      {modified && info?.status === "draft" ? (
        <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--theme-warning-700)", fontWeight: 600 }}>
          Save your changes before testing or sending.
        </p>
      ) : null}

      {isSent ? (
        <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--theme-success-700)", fontWeight: 600 }}>
          This broadcast has been sent and cannot be edited or sent again.
        </p>
      ) : null}

      {isCancelled ? (
        <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--theme-elevation-700)", fontWeight: 600 }}>
          This broadcast was cancelled.
        </p>
      ) : null}

      {!info?.canSend && info?.status === "draft" ? (
        <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--theme-elevation-600)" }}>
          You can prepare and test this draft, but only roles with the Send permission can send broadcasts.
        </p>
      ) : null}

      {message ? (
        <p role="status" style={{ margin: 0, fontSize: "0.875rem", color: "var(--theme-success-800)", fontWeight: 600 }}>
          {message}
        </p>
      ) : null}

      {error ? (
        <p role="alert" style={{ margin: 0, fontSize: "0.875rem", color: "var(--theme-error-700)", fontWeight: 600 }}>
          {error}
        </p>
      ) : null}

      {showConfirm && info ? (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="broadcast-confirm-title"
          style={{ padding: "1rem", border: "2px solid var(--theme-warning-500)", borderRadius: "0.5rem", background: "var(--theme-elevation-0)", display: "grid", gap: "0.5rem" }}
        >
          <strong id="broadcast-confirm-title">Confirm broadcast send</strong>
          <p style={{ margin: 0, fontSize: "0.875rem" }}>
            Send <strong>&ldquo;{info.subject}&rdquo;</strong> ({typeLabel}) to{" "}
            <strong>{info.recipientCount}</strong> eligible recipient{info.recipientCount === 1 ? "" : "s"}?
            Sent broadcasts cannot be edited or sent again.
          </p>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="button"
              className="btn btn--style-primary btn--size-small"
              onClick={() => void handleSendBroadcast()}
              disabled={sending}
            >
              Confirm &amp; send
            </button>
            <button
              type="button"
              className="btn btn--style-secondary btn--size-small"
              onClick={() => setShowConfirm(false)}
              disabled={sending}
            >
              Go back
            </button>
          </div>
        </div>
      ) : null}

      {showPreview && info ? (
        <iframe
          title="Broadcast email preview"
          sandbox=""
          srcDoc={info.html}
          style={{ width: "100%", minHeight: "420px", border: "1px solid var(--theme-elevation-200)", borderRadius: "0.5rem", background: "#fff" }}
        />
      ) : null}
    </div>
  );
}

