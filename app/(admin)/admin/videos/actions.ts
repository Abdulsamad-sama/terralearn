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
  } catch (error: unknown) {
    console.error("Direct upload error:", error);
    return { success: false, error: "Failed to generate upload URL" };
  }
}

export async function updateVideoTitle(videoId: string, title: string) {
  await requireEditor();
  
  const trimmed = title.trim();
  if (!trimmed || trimmed.length > 255) {
    return { success: false, error: "Title must be between 1 and 255 characters." };
  }

  try {
    await prisma.video.update({
      where: { id: videoId },
      data: { title: trimmed },
    });
    return { success: true };
  } catch (error) {
    console.error("Update video title error:", error);
    return { success: false, error: "Failed to update video title." };
  }
}

export async function deleteVideo(videoId: string) {
  await requireEditor();
  try {
    const video = await prisma.video.findUnique({
      where: { id: videoId },
    });

    if (!video) {
      return { success: false, error: "Video not found" };
    }

    if (video.muxAssetId) {
      try {
        await mux.video.assets.delete(video.muxAssetId);
      } catch (err) {
        console.error("Failed to delete Mux asset (may already be deleted):", err);
      }
    }

    await prisma.video.delete({
      where: { id: videoId },
    });

    return { success: true };
  } catch (error) {
    console.error("Delete video error:", error);
    return { success: false, error: "Failed to delete video" };
  }
}
