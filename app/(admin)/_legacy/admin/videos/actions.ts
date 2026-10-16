"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/_legacy/auth-check";
import { writeAudit } from "@/lib/_legacy/audit";
import { createMuxDirectUpload } from "@/lib/mux";
import { parseYouTubeUrl, fetchYouTubeOEmbed, copyExternalThumbnailToR2 } from "@/lib/video/youtube";
import { prisma } from "@/lib/prisma";
import { MuxVideoStatus } from "@prisma/client";
import type { Prisma, ContentStatus } from "@prisma/client";
import type { ActionResult } from "@/types/action-result";
import { z } from "zod";

// ─── Mux Direct Upload ───────────────────────────────────────────────────────

const createMuxUploadSchema = z.object({
  title: z.string().min(1).max(255).trim(),
  corsOrigin: z.string().url().optional(),
});

export async function createMuxUploadAction(
  data: unknown
): Promise<ActionResult<{ uploadUrl: string; uploadId: string; contentId: string; muxVideoId: string }>> {
  const actorId = await requireRole("ADMIN", "EDITOR");

  const parsed = createMuxUploadSchema.safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Title is required.",
        fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
      },
    };
  }

  try {
    const { uploadUrl, uploadId } = await createMuxDirectUpload(
      parsed.data.corsOrigin ?? process.env.NEXT_PUBLIC_APP_URL ?? "*"
    );

    // Create placeholder content row
    const content = await prisma.content.create({
      data: {
        title: parsed.data.title,
        slug: `video-${Date.now()}`,
        type: "VIDEO",
        status: "DRAFT",
      },
    });

    // Create MuxVideo row linked to the upload
    const muxVideo = await prisma.muxVideo.create({
      data: {
        contentId: content.id,
        status: MuxVideoStatus.PREPARING,
        providerUploadId: uploadId,
        providerAssetId: null,
      },
    });

    await writeAudit({
      actorId,
      action: "video.muxUploadCreated",
      entityType: "Content",
      entityId: content.id,
      metadata: { uploadId, title: parsed.data.title },
    });

    return {
      ok: true,
      data: {
        uploadUrl,
        uploadId,
        contentId: content.id,
        muxVideoId: muxVideo.id,
      },
    };
  } catch (err) {
    console.error("[createMuxUploadAction]", err);
    return { ok: false, error: { code: "SERVER_ERROR", message: "Failed to create Mux upload." } };
  }
}

// ─── Fetch YouTube metadata & optionally copy thumbnail ──────────────────────

const fetchYouTubeMetaSchema = z.object({
  url: z.string().min(1),
  copyThumbnail: z.boolean().default(true),
});

export async function fetchYouTubeMetadataAction(
  data: unknown
): Promise<ActionResult<{
  videoId: string;
  isShort: boolean;
  canonicalUrl: string;
  title: string;
  thumbnailMediaId: string | null;
  thumbnailUrl: string | null;
}>> {
  await requireRole("ADMIN", "EDITOR");

  const parsed = fetchYouTubeMetaSchema.safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      error: { code: "VALIDATION_ERROR", message: "A valid YouTube URL is required." },
    };
  }

  const ytParsed = parseYouTubeUrl(parsed.data.url);
  if (!ytParsed) {
    return {
      ok: false,
      error: {
        code: "INVALID_YOUTUBE_URL",
        message: "Could not parse a valid YouTube video ID from that URL.",
        fieldErrors: { url: ["Must be a valid YouTube watch, share, shorts, or embed URL."] },
      },
    };
  }

  // Fetch oEmbed metadata (non-blocking if unavailable)
  const oEmbed = await fetchYouTubeOEmbed(ytParsed.videoId);

  // Copy thumbnail to R2
  let thumbnailMediaId: string | null = null;
  let thumbnailPublicUrl: string | null = null;
  if (parsed.data.copyThumbnail && oEmbed?.thumbnailUrl) {
    const copied = await copyExternalThumbnailToR2(oEmbed.thumbnailUrl, {
      title: oEmbed.title,
    });
    if (copied) {
      thumbnailMediaId = copied.id;
      thumbnailPublicUrl = copied.url;
    }
  }

  return {
    ok: true,
    data: {
      videoId: ytParsed.videoId,
      isShort: ytParsed.isShort,
      canonicalUrl: ytParsed.canonicalUrl,
      title: oEmbed?.title ?? "",
      thumbnailMediaId,
      thumbnailUrl: thumbnailPublicUrl,
    },
  };
}

// ─── Save external video link to a content record ────────────────────────────

const saveExternalVideoSchema = z.object({
  contentId: z.string().min(1),
  videoId: z.string().regex(/^[a-zA-Z0-9_-]{11}$/, "Invalid YouTube video ID"),
  sourceUrl: z.string().url(),
  isShort: z.boolean().default(false),
});

export async function saveExternalVideoAction(
  data: unknown
): Promise<ActionResult<void>> {
  const actorId = await requireRole("ADMIN", "EDITOR");

  const parsed = saveExternalVideoSchema.safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid video data.",
        fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
      },
    };
  }

  try {
    // Check content exists
    const content = await prisma.content.findUnique({ where: { id: parsed.data.contentId } });
    if (!content) {
      return { ok: false, error: { code: "NOT_FOUND", message: "Content record not found." } };
    }

    // Upsert ExternalVideo row
    await prisma.externalVideo.upsert({
      where: { contentId: parsed.data.contentId },
      create: {
        contentId: parsed.data.contentId,
        provider: "YOUTUBE",
        providerVideoId: parsed.data.videoId,
        sourceUrl: parsed.data.sourceUrl,
        isShort: parsed.data.isShort,
      },
      update: {
        providerVideoId: parsed.data.videoId,
        sourceUrl: parsed.data.sourceUrl,
        isShort: parsed.data.isShort,
      },
    });

    await writeAudit({
      actorId,
      action: "video.externalLinked",
      entityType: "Content",
      entityId: parsed.data.contentId,
      metadata: { provider: "YOUTUBE", videoId: parsed.data.videoId, isShort: parsed.data.isShort },
    });

    revalidatePath("/admin/videos");
    revalidatePath("/admin/content");
    revalidatePath("/explore");

    return { ok: true, data: undefined };
  } catch (err) {
    console.error("[saveExternalVideoAction]", err);
    return { ok: false, error: { code: "SERVER_ERROR", message: "Failed to link external video." } };
  }
}

// ─── Delete video (Mux asset + DB row) ──────────────────────────────────────

export async function deleteVideoAction(
  contentId: string
): Promise<ActionResult<void>> {
  const actorId = await requireRole("ADMIN", "EDITOR");

  try {
    const muxVideo = await prisma.muxVideo.findUnique({ where: { contentId } });
    const externalVideo = await prisma.externalVideo.findUnique({ where: { contentId } });

    if (!muxVideo && !externalVideo) {
      return { ok: false, error: { code: "NOT_FOUND", message: "No video found for this content." } };
    }

    if (muxVideo?.providerAssetId) {
      try {
        const { getMuxClient } = await import("@/lib/mux");
        const client = getMuxClient();
        await client.video.assets.delete(muxVideo.providerAssetId);
      } catch (muxErr) {
        // Log but do not block — asset may already be deleted or pending
        console.warn("[deleteVideoAction] Mux asset deletion failed:", muxErr);
      }
    }

    // Delete DB records — cascade on Content deletion handles MuxVideo/ExternalVideo
    if (muxVideo) {
      await prisma.muxVideo.delete({ where: { contentId } });
    }
    if (externalVideo) {
      await prisma.externalVideo.delete({ where: { contentId } });
    }

    await writeAudit({
      actorId,
      action: "video.delete",
      entityType: "Content",
      entityId: contentId,
      metadata: {
        hadMux: muxVideo !== null,
        hadExternal: externalVideo !== null,
      },
    });

    revalidatePath("/admin/videos");
    revalidatePath("/admin/content");

    return { ok: true, data: undefined };
  } catch (err) {
    console.error("[deleteVideoAction]", err);
    return { ok: false, error: { code: "SERVER_ERROR", message: "Failed to delete video." } };
  }
}

// ─── Video Picker Queries ────────────────────────────────────────────────────

export interface VideoPickerItem {
  id: string;
  title: string;
  slug: string;
  status: ContentStatus;
  publishedAt: Date | null;
  coverUrl: string | null;
  coverAlt: string | null;
  sourceType: "MUX" | "YOUTUBE" | "NONE";
  durationSeconds: number | null;
  isShort: boolean;
  topics: Array<{ id: string; name: string }>;
}

export async function getVideoListAction(params?: {
  search?: string;
  topicId?: string;
}): Promise<ActionResult<{ items: VideoPickerItem[]; topics: Array<{ id: string; name: string }> }>> {
  await requireRole("ADMIN", "EDITOR");

  try {
    const whereClause: Prisma.ContentWhereInput = {
      type: "VIDEO",
      ...(params?.search?.trim()
        ? {
            title: {
              contains: params.search.trim(),
              mode: "insensitive",
            },
          }
        : {}),
      ...(params?.topicId
        ? {
            topics: {
              some: {
                topicId: params.topicId,
              },
            },
          }
        : {}),
    };

    const [contents, allTopics] = await Promise.all([
      prisma.content.findMany({
        where: whereClause,
        include: {
          muxVideo: true,
          externalVideo: true,
          cover: { select: { url: true, altText: true } },
          topics: {
            include: {
              topic: { select: { id: true, name: true } },
            },
            orderBy: { sortOrder: "asc" },
          },
        },
        orderBy: { updatedAt: "desc" },
        take: 50,
      }),
      prisma.topic.findMany({
        select: { id: true, name: true },
        orderBy: { sortOrder: "asc" },
      }),
    ]);

    const items: VideoPickerItem[] = contents.map((c) => ({
      id: c.id,
      title: c.title,
      slug: c.slug,
      status: c.status,
      publishedAt: c.publishedAt,
      coverUrl: c.cover?.url ?? c.muxVideo?.thumbnailUrl ?? null,
      coverAlt: c.cover?.altText ?? c.title,
      sourceType: c.muxVideo ? "MUX" : c.externalVideo ? "YOUTUBE" : "NONE",
      durationSeconds: c.muxVideo?.durationSeconds ?? null,
      isShort: c.externalVideo?.isShort ?? false,
      topics: c.topics.map((t) => ({ id: t.topic.id, name: t.topic.name })),
    }));

    return { ok: true, data: { items, topics: allTopics } };
  } catch (err) {
    console.error("[getVideoListAction]", err);
    return { ok: false, error: { code: "SERVER_ERROR", message: "Failed to fetch videos." } };
  }
}

export async function getVideoItemAction(
  contentId: string
): Promise<ActionResult<VideoPickerItem>> {
  await requireRole("ADMIN", "EDITOR");

  try {
    const c = await prisma.content.findUnique({
      where: { id: contentId },
      include: {
        muxVideo: true,
        externalVideo: true,
        cover: { select: { url: true, altText: true } },
        topics: {
          include: {
            topic: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!c || c.type !== "VIDEO") {
      return { ok: false, error: { code: "NOT_FOUND", message: "Video not found." } };
    }

    const item: VideoPickerItem = {
      id: c.id,
      title: c.title,
      slug: c.slug,
      status: c.status,
      publishedAt: c.publishedAt,
      coverUrl: c.cover?.url ?? c.muxVideo?.thumbnailUrl ?? null,
      coverAlt: c.cover?.altText ?? c.title,
      sourceType: c.muxVideo ? "MUX" : c.externalVideo ? "YOUTUBE" : "NONE",
      durationSeconds: c.muxVideo?.durationSeconds ?? null,
      isShort: c.externalVideo?.isShort ?? false,
      topics: c.topics.map((t) => ({ id: t.topic.id, name: t.topic.name })),
    };

    return { ok: true, data: item };
  } catch (err) {
    console.error("[getVideoItemAction]", err);
    return { ok: false, error: { code: "SERVER_ERROR", message: "Failed to fetch video." } };
  }
}
