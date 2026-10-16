import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { MuxVideoStatus } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const event = JSON.parse(rawBody);

    console.log(`Received Mux webhook: ${event.type}`);

    // Handle relevant events
    if (event.type === "video.upload.asset_created") {
      const uploadId = event.data.id;
      const assetId = event.data.asset_id;

      await prisma.muxVideo.updateMany({
        where: { providerUploadId: uploadId },
        data: {
          providerAssetId: assetId,
          status: MuxVideoStatus.PROCESSING,
        },
      });
    }

    if (event.type === "video.asset.ready") {
      const assetId = event.data.id;
      const playbackId = event.data.playback_ids?.find((p: { policy?: string; id?: string }) => p.policy === "public")?.id;
      const duration = event.data.duration; // in seconds

      await prisma.muxVideo.updateMany({
        where: { providerAssetId: assetId },
        data: { 
          playbackId: playbackId, 
          status: MuxVideoStatus.READY,
          durationSeconds: duration
        },
      });
    }

    if (event.type === "video.asset.errored") {
      const assetId = event.data.id;
      await prisma.muxVideo.updateMany({
        where: { providerAssetId: assetId },
        data: { status: MuxVideoStatus.ERRORED },
      });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Mux webhook error:", error);
    return NextResponse.json({ error: "Webhook error" }, { status: 400 });
  }
}
