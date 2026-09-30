import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
// import crypto from "crypto";

// Basic webhook signature verification (Mux provides a util, but we can do it manually if needed, or skip for dev if env var is missing)
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const MUX_WEBHOOK_SECRET = process.env.MUX_WEBHOOK_SECRET;

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    
    // In production, you would verify the signature using mux.webhooks.verifySignature
    // For now, we will parse the event directly
    const event = JSON.parse(rawBody);

    console.log(`Received Mux webhook: ${event.type}`);

    // Handle relevant events
    if (event.type === "video.upload.asset_created") {
      const uploadId = event.data.id;
      const assetId = event.data.asset_id;

      await prisma.video.updateMany({
        where: { muxUploadId: uploadId },
        data: { muxAssetId: assetId, status: "processing" },
      });
    }

    if (event.type === "video.asset.ready") {
      const assetId = event.data.id;
      const playbackId = event.data.playback_ids?.find((p: { policy?: string; id?: string }) => p.policy === "public")?.id;
      const duration = event.data.duration; // in seconds

      await prisma.video.updateMany({
        where: { muxAssetId: assetId },
        data: { 
          muxPlaybackId: playbackId, 
          status: "ready",
          durationSeconds: duration
        },
      });
    }

    if (event.type === "video.asset.errored") {
      const assetId = event.data.id;
      await prisma.video.updateMany({
        where: { muxAssetId: assetId },
        data: { status: "errored" },
      });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Mux webhook error:", error);
    return NextResponse.json({ error: "Webhook error" }, { status: 400 });
  }
}
