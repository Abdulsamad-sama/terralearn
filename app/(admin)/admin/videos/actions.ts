"use server";

import { requireEditor } from "@/lib/auth-check";
import { mux } from "@/lib/mux";
import { prisma } from "@/lib/prisma";

export async function createDirectUpload() {
  await requireEditor();

  try {
    const upload = await mux.video.uploads.create({
      new_asset_settings: {
        playback_policy: ["public"],
        mp4_support: "standard", // Optional but good for download links
      },
      cors_origin: "*",
    });

    if (!upload.url || !upload.id) {
      throw new Error("Failed to get upload URL from Mux");
    }

    const video = await prisma.video.create({
      data: {
        title: "Untitled Video",
        status: "preparing",
        muxUploadId: upload.id,
        muxAssetId: upload.asset_id || null, 
        // Note: asset_id might be null until processing starts, 
        // so we might want to map the upload_id instead if we wanted to track the upload.
        // But webhook gives us upload_id -> asset_id.
        // Let's just create a basic record for now.
      }
    });

    return { 
      success: true, 
      uploadUrl: upload.url,
      uploadId: upload.id,
      videoId: video.id 
    };
  } catch (error: any) {
    console.error("Direct upload error:", error);
    return { success: false, error: "Failed to generate upload URL" };
  }
}
