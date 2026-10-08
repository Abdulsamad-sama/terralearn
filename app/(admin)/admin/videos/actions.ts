"use server";

import { requireRole } from "@/lib/auth-check";
import { mux } from "@/lib/mux";
import { prisma } from "@/lib/prisma";
import { MuxVideoStatus } from "@prisma/client";

export async function createDirectUpload(title?: string, contentId?: string) {
  await requireRole("ADMIN", "EDITOR");

  try {
    let targetContentId = contentId;
    if (!targetContentId) {
      const videoTitle = title?.trim() || "Untitled Video";
      const slug = `video-${Date.now()}`;
      const content = await prisma.content.create({
        data: {
          title: videoTitle,
          slug,
          type: "VIDEO",
          status: "DRAFT",
        },
      });
      targetContentId = content.id;
    }

    const upload = await mux.video.uploads.create({
      new_asset_settings: {
        playback_policy: ["public"],
      },
      cors_origin: "*",
    });

    if (!upload.url || !upload.id) {
      throw new Error("Failed to get upload URL from Mux");
    }

    const video = await prisma.muxVideo.create({
      data: {
        contentId: targetContentId,
        status: MuxVideoStatus.PREPARING,
        providerUploadId: upload.id,
        providerAssetId: upload.asset_id || null,
      },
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

export async function deleteVideo(videoId: string) {
  await requireRole("ADMIN", "EDITOR");
  try {
    const video = await prisma.muxVideo.findUnique({
      where: { id: videoId },
    });

    if (!video) {
      return { success: false, error: "Video not found" };
    }

    if (video.providerAssetId) {
      try {
        await mux.video.assets.delete(video.providerAssetId);
      } catch (err) {
        console.error("Failed to delete Mux asset (may already be deleted):", err);
      }
    }

    await prisma.muxVideo.delete({
      where: { id: videoId },
    });

    return { success: true };
  } catch (error) {
    console.error("Delete video error:", error);
    return { success: false, error: "Failed to delete video" };
  }
}
