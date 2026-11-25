import { getPayload } from "payload";
import config from "@/payload.config";
import { env } from "@/lib/env";
import { verifyMuxWebhookSignature } from "@/lib/video/mux-service";

/**
 * POST /api/mux/webhook
 *
 * Receives Mux lifecycle events, verifies the HMAC signature, and updates
 * the matching Payload Video record using existing video columns
 * (`providerVideoId`, `sourceUrl`, `thumbnailStatus`).
 *
 * All writes use `overrideAccess: true` so they succeed regardless of the
 * visitor's authentication state.
 *
 * Idempotency: each handler checks the current doc before writing so a
 * duplicate delivery of the same event cannot corrupt the record.
 */
export async function POST(req: Request): Promise<Response> {
  const rawBody = await req.text();

  try {
    await verifyMuxWebhookSignature(rawBody, req.headers, env.MUX_WEBHOOK_SECRET);
  } catch {
    return Response.json({ error: "Invalid signature" }, { status: 401 });
  }

  let event: { type: string; data: Record<string, unknown> };
  try {
    event = JSON.parse(rawBody) as typeof event;
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  try {
    const payload = await getPayload({ config });
    await handleMuxEvent(payload, event.type, event.data);
    return Response.json({ received: true });
  } catch (error) {
    console.error("[mux/webhook] handler error", error);
    return Response.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function handleMuxEvent(
  payload: Awaited<ReturnType<typeof getPayload>>,
  type: string,
  data: Record<string, unknown>,
): Promise<void> {
  if (type === "video.upload.asset_created") {
    const uploadId = data.id as string | undefined;
    const assetId = data.asset_id as string | undefined;
    if (!uploadId || !assetId) return;

    const result = await payload.find({
      collection: "videos",
      where: { providerVideoId: { equals: uploadId } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    });
    const doc = result.docs[0];
    if (!doc) return;

    await payload.update({
      collection: "videos",
      id: doc.id,
      data: {
        providerVideoId: assetId,
        sourceUrl: `mux://asset/${assetId}`,
        thumbnailStatus: "pending",
      },
      overrideAccess: true,
    });
    return;
  }

  if (type === "video.asset.ready") {
    const assetId = data.id as string | undefined;
    const playbackIds = data.playback_ids as Array<{ policy?: string; id?: string }> | undefined;
    const playbackId = playbackIds?.find((p) => p.policy === "public")?.id;
    if (!assetId || !playbackId) return;

    const result = await payload.find({
      collection: "videos",
      where: {
        or: [
          { providerVideoId: { equals: assetId } },
          { providerVideoId: { equals: playbackId } },
        ],
      },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    });
    const doc = result.docs[0];
    if (!doc) return;

    // Idempotent: already updated
    if (doc.providerVideoId === playbackId) return;

    await payload.update({
      collection: "videos",
      id: doc.id,
      data: {
        providerVideoId: playbackId,
        sourceUrl: `https://stream.mux.com/${playbackId}.m3u8`,
        thumbnailStatus: "available",
      },
      overrideAccess: true,
    });
    return;
  }

  if (type === "video.asset.errored") {
    const assetId = data.id as string | undefined;
    if (!assetId) return;

    const result = await payload.find({
      collection: "videos",
      where: { providerVideoId: { equals: assetId } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    });
    const doc = result.docs[0];
    if (!doc) return;

    await payload.update({
      collection: "videos",
      id: doc.id,
      data: { thumbnailStatus: "missing" },
      overrideAccess: true,
    });
  }
}
