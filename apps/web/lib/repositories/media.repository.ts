import "server-only";
import { prisma } from "@/lib/prisma";
import { deleteR2Object } from "@/lib/r2";
import type { MediaType, Prisma } from "@prisma/client";
import type { ActionResult } from "@/types/action-result";

export type MediaFilters = {
  type?: MediaType;
  search?: string;
  page?: number;
  limit?: number;
};

export async function getAllMedia(filters: MediaFilters = {}) {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.max(1, Math.min(100, filters.limit ?? 24));
  const skip = (page - 1) * limit;

  const where: Prisma.MediaWhereInput = {
    ...(filters.type && { type: filters.type }),
    ...(filters.search && {
      OR: [
        { filename: { contains: filters.search, mode: "insensitive" } },
        { altText: { contains: filters.search, mode: "insensitive" } },
      ],
    }),
  };

  const [items, total] = await Promise.all([
    prisma.media.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.media.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getMediaById(id: string) {
  return prisma.media.findUnique({
    where: { id },
  });
}

export async function createMediaRecord(data: {
  type: MediaType;
  filename: string;
  url: string;
  storageKey: string;
  mimeType: string;
  size: number;
  altText?: string | null;
  width?: number | null;
  height?: number | null;
}) {
  return prisma.media.create({
    data: {
      type: data.type,
      filename: data.filename,
      url: data.url,
      storageKey: data.storageKey,
      mimeType: data.mimeType,
      size: data.size,
      altText: data.altText ?? null,
      width: data.width ?? null,
      height: data.height ?? null,
    },
  });
}

export async function updateMediaAltText(id: string, altText: string) {
  return prisma.media.update({
    where: { id },
    data: { altText },
  });
}

/**
 * Recursively scans a JSON value to determine if a target ID or URL is present.
 */
function jsonContainsReference(value: unknown, targetId: string, targetUrl: string): boolean {
  if (!value) return false;
  if (typeof value === "string") {
    return value === targetId || value === targetUrl;
  }
  if (Array.isArray(value)) {
    return value.some((item) => jsonContainsReference(item, targetId, targetUrl));
  }
  if (typeof value === "object") {
    return Object.values(value as Record<string, unknown>).some((val) =>
      jsonContainsReference(val, targetId, targetUrl)
    );
  }
  return false;
}

/**
 * Performs a comprehensive scan across relational foreign keys, legacy URLs,
 * and Page.sections JSON to check if a Media asset is currently in use.
 */
export async function isMediaReferenced(id: string): Promise<{ referenced: boolean; reason?: string }> {
  const media = await prisma.media.findUnique({ where: { id } });
  if (!media) return { referenced: false };

  // 1. Direct foreign key relationships
  const [contentCount, topicCount, programCount] = await Promise.all([
    prisma.content.count({ where: { coverMediaId: id } }),
    prisma.topic.count({ where: { coverMediaId: id } }),
    prisma.program.count({ where: { flyerMediaId: id } }),
  ]);

  if (contentCount > 0) return { referenced: true, reason: "Referenced as a content cover image" };
  if (topicCount > 0) return { referenced: true, reason: "Referenced as a topic cover image" };
  if (programCount > 0) return { referenced: true, reason: "Referenced as a program flyer image" };

  // 2. Legacy URL references
  const [legacyProgramCount, legacyTeamMemberCount] = await Promise.all([
    prisma.program.count({ where: { imageUrl: media.url } }),
    prisma.teamMember.count({ where: { photoUrl: media.url } }),
  ]);

  if (legacyProgramCount > 0) return { referenced: true, reason: "Referenced in program image URL" };
  if (legacyTeamMemberCount > 0) return { referenced: true, reason: "Referenced in team member photo URL" };

  // 3. Deep scan Page.sections JSON
  const pages = await prisma.page.findMany({
    select: { id: true, title: true, sections: true },
  });

  for (const page of pages) {
    if (page.sections && jsonContainsReference(page.sections, id, media.url)) {
      return { referenced: true, reason: `Referenced in page sections of "${page.title}"` };
    }
  }

  return { referenced: false };
}

/**
 * Deletes a Media record atomically:
 * 1. Checks all references (aborts if in use).
 * 2. Deletes the DB record first.
 * 3. Deletes the R2 object second.
 */
export async function deleteMedia(id: string): Promise<ActionResult> {
  const referenceCheck = await isMediaReferenced(id);
  if (referenceCheck.referenced) {
    return {
      ok: false,
      error: {
        code: "MEDIA_REFERENCED",
        message: `Cannot delete media: ${referenceCheck.reason ?? "asset is currently referenced"}.`,
      },
    };
  }

  const media = await prisma.media.findUnique({ where: { id } });
  if (!media) {
    return {
      ok: false,
      error: {
        code: "MEDIA_NOT_FOUND",
        message: "Media record does not exist.",
      },
    };
  }

  // 1. Delete DB row first
  await prisma.media.delete({ where: { id } });

  // 2. Delete R2 object second
  if (media.storageKey) {
    try {
      await deleteR2Object(media.storageKey);
    } catch (error) {
      console.warn(`[Media] Failed to delete R2 object for key ${media.storageKey}:`, error);
      // Non-blocking: DB consistency is preserved; orphaned key can be cleaned up
    }
  }

  return { ok: true, data: undefined };
}
