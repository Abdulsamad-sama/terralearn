import type { Payload } from "payload";
import { absolutizeEmailHtml, renderBannerHtml, siteUrl } from "./html";
import { lexicalToEmailHtml } from "./lexical-to-html";
import { getEligibleRecipients } from "./preferences";
import { RESEND_BATCH_LIMIT, sendEmailBatch, type BatchEmailResult } from "./send";
import { broadcastEmail } from "./templates";
import { EMAIL_TYPE_LABELS, isBroadcastType, normalizeEmail, type BroadcastType } from "./types";
import { buildManagePreferencesUrl, buildUnsubscribeHeaders, buildUnsubscribeUrl } from "./unsubscribe";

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
  getRecipients?: (payload: Payload, type: BroadcastType) => Promise<string[]>;
  sendBatch?: typeof sendEmailBatch;
  batchSize?: number;
}

function getBroadcastTypeOrThrow(raw: unknown): BroadcastType {
  if (!isBroadcastType(raw)) {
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
  emailType: BroadcastType;
  subject: string;
  previewText?: string | null;
  body: unknown;
  topBanner?: unknown;
  topBannerLink?: string | null;
  bottomBanner?: unknown;
  bottomBannerLink?: string | null;
  baseUrl?: string;
  secret?: string;
}): { html: string; headers?: Record<string, string> } {
  const bodyHtml = absolutizeEmailHtml(lexicalToEmailHtml(args.body), args.baseUrl);
  const topBannerHtml = renderBannerHtml(args.topBanner, args.topBannerLink, args.baseUrl);
  const bottomBannerHtml = renderBannerHtml(args.bottomBanner, args.bottomBannerLink, args.baseUrl);
  const unsubscribeUrl =
    args.emailType === "policy"
      ? null
      : buildUnsubscribeUrl(args.email, args.emailType, {
          baseUrl: args.baseUrl,
          secret: args.secret,
        });
  const manageUrl = buildManagePreferencesUrl(
    args.email,
    args.emailType === "policy" ? "newsletter" : args.emailType,
    { baseUrl: args.baseUrl, secret: args.secret },
  );
  const headers =
    args.emailType === "policy"
      ? undefined
      : buildUnsubscribeHeaders(args.email, args.emailType, {
          baseUrl: args.baseUrl,
          secret: args.secret,
        });
  const reason =
    args.emailType === "policy"
      ? "You are receiving this notice because you have an account with TerraLearn or signed up for our emails."
      : `You are receiving this because you signed up for TerraLearn ${EMAIL_TYPE_LABELS[args.emailType].toLowerCase()}.`;

  return {
    html: broadcastEmail({
      subject: args.subject,
      previewText: args.previewText,
      bodyHtml,
      topBannerHtml,
      bottomBannerHtml,
      unsubscribeUrl,
      manageUrl,
      siteUrl: args.baseUrl ?? siteUrl(),
      reason,
      emailType: args.emailType,
    }),
    ...(headers ? { headers } : {}),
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
    depth: 1,
    overrideAccess: true,
  });

  if (broadcast.status === "sent") {
    throw new Error("This broadcast has already been sent and cannot be sent again.");
  }
  if (broadcast.status === "cancelled") {
    throw new Error("This broadcast was cancelled and cannot be sent.");
  }

  const emailType = getBroadcastTypeOrThrow(broadcast.emailType);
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
      topBanner: broadcast.topBanner,
      topBannerLink: broadcast.topBannerLink,
      bottomBanner: broadcast.bottomBanner,
      bottomBannerLink: broadcast.bottomBannerLink,
    });
    return {
      to: email,
      subject: broadcast.subject,
      html: rendered.html,
      ...(rendered.headers ? { headers: rendered.headers } : {}),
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

