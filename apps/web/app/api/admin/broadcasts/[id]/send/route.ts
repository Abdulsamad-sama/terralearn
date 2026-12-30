import { getPayload, type PayloadRequest } from "payload";
import config from "@/payload.config";
import { canRequest } from "@/components/payload/access/role-access";
import { cancelBroadcast, sendBroadcastBatch } from "@/lib/email/broadcast-sender";

import { ResendRateLimitError } from "@/lib/email/send";

export const maxDuration = 60;

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await context.params;
  const broadcastId = Number(id);
  if (!Number.isSafeInteger(broadcastId) || broadcastId <= 0) {
    return Response.json({ error: "Invalid broadcast ID." }, { status: 400 });
  }

  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: req.headers });
  if (!user || typeof user.id !== "number") {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }

  const authReq = { payload, user, context: {} } as PayloadRequest;
  if (!(await canRequest(authReq, "broadcasts", "send"))) {
    return Response.json({ error: "You do not have permission to send broadcasts." }, { status: 403 });
  }

  const body = (await req.json().catch(() => null)) as { cancel?: boolean } | null;

  try {
    if (body?.cancel === true) {
      const result = await cancelBroadcast(payload, broadcastId);
      return Response.json({ ok: true, ...result });
    }

    const summary = await sendBroadcastBatch(payload, broadcastId, user.id);
    return Response.json({ ok: true, ...summary });
  } catch (err) {
    if (err instanceof ResendRateLimitError) {
      return Response.json({ ok: false, error: err.message }, { status: 429 });
    }
    const message = err instanceof Error ? err.message : "Could not send broadcast.";
    const status = message.includes("already been sent") || message.includes("cancelled") ? 409 : 500;
    return Response.json({ ok: false, error: message }, { status });
  }
}

