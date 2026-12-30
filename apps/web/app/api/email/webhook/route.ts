import { Resend } from "resend";
import { getPayload } from "payload";
import config from "@/payload.config";
import { suppressEmail } from "@/lib/email/preferences";

interface ResendWebhookEvent {
  type?: string;
  data?: {
    to?: string | string[];
    bounce?: { type?: string };
  };
}

/**
 * POST /api/email/webhook
 *
 * Signature-checked Resend webhook (Svix headers: svix-id, svix-timestamp, svix-signature).
 * Automatically suppresses addresses on `email.bounced` and `email.complained`
 * so no future broadcasts are sent to them.
 */
export async function POST(req: Request): Promise<Response> {
  const webhookSecret = process.env.RESEND_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return Response.json({ error: "Webhook secret is not configured." }, { status: 503 });
  }

  const svixId = req.headers.get("svix-id");
  const svixTimestamp = req.headers.get("svix-timestamp");
  const svixSignature = req.headers.get("svix-signature");
  if (!svixId || !svixTimestamp || !svixSignature) {
    return Response.json({ error: "Missing webhook signature headers." }, { status: 401 });
  }

  // Always verify against the raw request body string.
  const rawBody = await req.text();
  const resend = new Resend(process.env.RESEND_API_KEY ?? "re_webhook_verify_only");

  let event: ResendWebhookEvent;
  try {
    event = resend.webhooks.verify({
      payload: rawBody,
      headers: {
        id: svixId,
        timestamp: svixTimestamp,
        signature: svixSignature,
      },
      webhookSecret,
    }) as ResendWebhookEvent;
  } catch {
    return Response.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  try {
    const payload = await getPayload({ config });
    await handleResendWebhookEvent(payload, event);
    return Response.json({ received: true });
  } catch (err) {
    console.error("[email/webhook] handler error:", err);
    return Response.json({ error: "Internal error." }, { status: 500 });
  }
}

export async function handleResendWebhookEvent(
  payload: Awaited<ReturnType<typeof getPayload>>,
  event: ResendWebhookEvent,
): Promise<void> {
  const isPermanentBounce =
    event.type === "email.bounced" && event.data?.bounce?.type !== "Transient";
  const reason = isPermanentBounce
    ? "bounced"
    : event.type === "email.complained"
      ? "complained"
      : null;

  if (!reason) return;

  const rawTo = event.data?.to;
  const recipients = Array.isArray(rawTo) ? rawTo : typeof rawTo === "string" ? [rawTo] : [];
  for (const recipient of recipients) {
    if (typeof recipient === "string" && recipient.includes("@")) {
      await suppressEmail(payload, recipient, reason);
    }
  }
}

