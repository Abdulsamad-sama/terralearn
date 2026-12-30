import type { Payload } from "payload";
import { lexicalToEmailHtml } from "./lexical-to-html";
import { getEligibleRecipients } from "./preferences";
import { RESEND_BATCH_LIMIT, sendEmailBatch, type BatchEmailResult } from "./send";
import { broadcastEmail } from "./templates";
import { isEmailType, normalizeEmail, type EmailType } from "./types";
import { buildUnsubscribeHeaders, buildUnsubscribeUrl } from "./unsubscribe";

export interface BroadcastBatchSummary {
  status: "draft" | "sending" | "sent" | "partly_failed" | "cancelled";
  recipientCount: number;
  sentCount: number;
  failedCount: number;
  skippedCount: number;
  remaining: number;
  batchSent: number;
  batchFailed: number;
  batchSkipped: number;
}

export interface BroadcastSenderDeps {
  getRecipients?: (payload: Payload, type: EmailType) => Promise<string[]>;
  sendBatch?: typeof sendEmailBatch;
  batchSize?: number;
}

function getEmailTypeOrThrow(raw: unknown): EmailType {
  if (!isEmailType(raw)) {
    throw new Error(`Invalid broadcast email type: ${String(raw)}`);
  }
  return raw;
}

async function loadExistingDeliveries(
  payload: Payload,
  broadcastId: number,
): Promise<Map<string, { id: number; status: string }>> {
  const map = new Map<string, { id: number; status: string }>();
  let page = 1;
  let hasNextPage = true;
  while (hasNextPage) {
    const res = await payload.find({
      collection: "broadcast-deliveries",
      where: { broadcast: { equals: broadcastId } },
      depth: 0,
      limit: 500,
      page,
      overrideAccess: true,
    });
    for (const doc of res.docs) {
      if (typeof doc.email === "string" && typeof doc.id === "number") {
        map.set(normalizeEmail(doc.email), { id: doc.id, status: String(doc.status) });
      }
    }
    hasNextPage = res.hasNextPage;
    page += 1;
  }
  return map;
}

export function renderBroadcastForRecipient(args: {
  email: string;
  emailType: EmailType;
  subject: string;
  previewText?: string | null;
  body: unknown;
  baseUrl?: string;
  secret?: string;
}): { html: string; headers: Record<string, string> } {
  const bodyHtml = lexicalToEmailHtml(args.body);
  const unsubscribeUrl = buildUnsubscribeUrl(args.email, args.emailType, {
    baseUrl: args.baseUrl,
    secret: args.secret,
  });
  const headers = buildUnsubscribeHeaders(args.email, args.emailType, {
    baseUrl: args.baseUrl,
    secret: args.secret,
  });
  return {
    html: broadcastEmail({
      subject: args.subject,
      previewText: args.previewText,
      bodyHtml,
      unsubscribeUrl,
      emailType: args.emailType,
    }),
    headers,
  };
}

/**
 * Sends at most one Resend batch (<= 100 emails) for a broadcast.
 * Designed to be called repeatedly until `remaining === 0` so each invocation
 * stays well inside Vercel function time limits.
 *
 * Guarantees:
 * - Re-checks opt-outs / suppressions just before each batch.
 * - Never sends twice to an address already recorded as `sent` in `broadcast-deliveries`.
 * - Refuses to re-send a broadcast that already finished with status `sent`.
 */
export async function sendBroadcastBatch(
  payload: Payload,
  broadcastId: number,
  senderUserId: number,
  deps?: BroadcastSenderDeps,
): Promise<BroadcastBatchSummary> {
  const broadcast = await payload.findByID({
    collection: "broadcasts",
    id: broadcastId,
    depth: 0,
    overrideAccess: true,
  });

  if (broadcast.status === "sent") {
    throw new Error("This broadcast has already been sent and cannot be sent again.");
  }
  if (broadcast.status === "cancelled") {
    throw new Error("This broadcast was cancelled and cannot be sent.");
  }

  const emailType = getEmailTypeOrThrow(broadcast.emailType);
  const getRecipients = deps?.getRecipients ?? getEligibleRecipients;
  const sendBatch = deps?.sendBatch ?? sendEmailBatch;
  const batchSize = Math.min(Math.max(1, deps?.batchSize ?? RESEND_BATCH_LIMIT), RESEND_BATCH_LIMIT);

  const [eligibleEmails, existingDeliveries] = await Promise.all([
    getRecipients(payload, emailType),
    loadExistingDeliveries(payload, broadcastId),
  ]);

  const nowIso = new Date().toISOString();
  const alreadySent = new Set<string>();
  const alreadyHandled = new Set<string>();
  for (const [email, info] of existingDeliveries) {
    if (info.status === "sent") {
      alreadySent.add(email);
      alreadyHandled.add(email);
    } else if (info.status === "skipped") {
      alreadyHandled.add(email);
    }
  }

  // Re-check recipients: anyone still eligible who has not yet been sent.
  const pending = eligibleEmails.filter((email) => !alreadySent.has(email));
  const eligibleSet = new Set(eligibleEmails);

  // Track previous deliveries that are no longer eligible (opted out / suppressed mid-send).
  let batchSkipped = 0;
  for (const [email, info] of existingDeliveries) {
    if (info.status === "failed" && !eligibleSet.has(email)) {
      await payload.create({
        collection: "broadcast-deliveries",
        data: { broadcast: broadcastId, email, status: "skipped", sentAt: nowIso },
        overrideAccess: true,
      }).catch(() => {});
      alreadyHandled.add(email);
      batchSkipped += 1;
    }
  }

  const slice = pending.slice(0, batchSize);
  const messages = slice.map((email) => {
    const rendered = renderBroadcastForRecipient({
      email,
      emailType,
      subject: broadcast.subject,
      previewText: broadcast.previewText,
      body: broadcast.body,
    });
    return {
      to: email,
      subject: broadcast.subject,
      html: rendered.html,
      headers: rendered.headers,
    };
  });

  const results: BatchEmailResult[] = messages.length > 0 ? await sendBatch(messages) : [];

  let batchSent = 0;
  let batchFailed = 0;
  let lastError: string | null = typeof broadcast.lastError === "string" ? broadcast.lastError : null;

  for (const res of results) {
    if (res.status === "sent") {
      batchSent += 1;
      alreadySent.add(res.to);
    } else {
      batchFailed += 1;
      lastError = res.error ?? "Delivery failed";
    }
    await payload.create({
      collection: "broadcast-deliveries",
      data: {
        broadcast: broadcastId,
        email: res.to,
        status: res.status,
        ...(res.resendId ? { resendId: res.resendId } : {}),
        ...(res.error ? { error: res.error } : {}),
        ...(res.status === "sent" ? { sentAt: new Date().toISOString() } : {}),
      },
      overrideAccess: true,
    });
  }

  const recipientCount = Math.max(
    typeof broadcast.recipientCount === "number" ? broadcast.recipientCount : 0,
    alreadySent.size + pending.length,
  );
  const sentCount = (typeof broadcast.sentCount === "number" ? broadcast.sentCount : 0) + batchSent;
  const failedCount = (typeof broadcast.failedCount === "number" ? broadcast.failedCount : 0) + batchFailed;
  const skippedCount = (typeof broadcast.skippedCount === "number" ? broadcast.skippedCount : 0) + batchSkipped;
  const remaining = Math.max(0, pending.length - slice.length);

  let nextStatus: BroadcastBatchSummary["status"];
  if (remaining > 0) {
    nextStatus = "sending";
  } else if (batchFailed > 0 || (failedCount > 0 && sentCount < recipientCount)) {
    nextStatus = "partly_failed";
  } else {
    nextStatus = "sent";
  }

  await payload.update({
    collection: "broadcasts",
    id: broadcastId,
    data: {
      status: nextStatus,
      recipientCount,
      sentCount,
      failedCount,
      skippedCount,
      sender: broadcast.sender ?? senderUserId,
      startedAt: broadcast.startedAt ?? nowIso,
      completedAt: remaining === 0 ? new Date().toISOString() : null,
      lastError,
    },
    context: { internalBroadcastUpdate: true },
    overrideAccess: true,
  });

  return {
    status: nextStatus,
    recipientCount,
    sentCount,
    failedCount,
    skippedCount,
    remaining,
    batchSent,
    batchFailed,
    batchSkipped,
  };
}

export async function cancelBroadcast(
  payload: Payload,
  broadcastId: number,
): Promise<{ status: "cancelled" }> {
  const broadcast = await payload.findByID({
    collection: "broadcasts",
    id: broadcastId,
    depth: 0,
    overrideAccess: true,
  });
  if (broadcast.status === "sent") {
    throw new Error("Sent broadcasts cannot be cancelled.");
  }
  await payload.update({
    collection: "broadcasts",
    id: broadcastId,
    data: {
      status: "cancelled",
      completedAt: new Date().toISOString(),
    },
    context: { internalBroadcastUpdate: true },
    overrideAccess: true,
  });
  return { status: "cancelled" };
}

