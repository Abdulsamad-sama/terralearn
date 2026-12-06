"use server";

import crypto from "node:crypto";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/_legacy/auth-check";
import { generateUploadUrl, fetchR2ObjectBytes, deleteR2Object, getPublicMediaUrl } from "@/lib/r2";
import {
  requestUploadUrlSchema,
  finalizeMediaSchema,
  updateAltTextSchema,
  verifyMagicBytes,
  isAllowedImageMime,
} from "@/lib/validations/media";
import {
  createMediaRecord,
  updateMediaAltText,
  deleteMedia,
  getAllMedia,
  getMediaById,
} from "@/lib/repositories/media.repository";
import { writeAudit } from "@/lib/_legacy/audit";
import type { ActionResult } from "@/types/action-result";
import type { MediaType } from "@prisma/client";

/**
 * Lists media items with pagination and search.
 */
export async function getMediaListAction(filters: {
  type?: MediaType;
  search?: string;
  page?: number;
  limit?: number;
} = {}): Promise<ActionResult<{
  items: Array<{
    id: string;
    type: MediaType;
    filename: string;
    url: string;
    mimeType: string | null;
    size: number | null;
    width: number | null;
    height: number | null;
    altText: string | null;
    createdAt: Date;
  }>;
  total: number;
  page: number;
  totalPages: number;
}>> {
  await requireRole("ADMIN", "EDITOR");

  try {
    const result = await getAllMedia(filters);
    return { ok: true, data: result };
  } catch (error) {
    console.error("[Media] Failed to query media list:", error);
    return {
      ok: false,
      error: { code: "QUERY_FAILED", message: "Failed to fetch media assets." },
    };
  }
}

/**
 * Gets a single media item by ID.
 */
export async function getMediaItemAction(id: string): Promise<ActionResult<{
  id: string;
  type: MediaType;
  filename: string;
  url: string;
  altText: string | null;
} | null>> {
  await requireRole("ADMIN", "EDITOR");

  try {
    const item = await getMediaById(id);
    if (!item) return { ok: true, data: null };
    return {
      ok: true,
      data: {
        id: item.id,
        type: item.type,
        filename: item.filename,
        url: item.url,
        altText: item.altText,
      },
    };
  } catch (error) {
    console.error("[Media] Failed to query media item:", error);
    return {
      ok: false,
      error: { code: "QUERY_FAILED", message: "Failed to fetch media item." },
    };
  }
}

/**
 * Step 1: Issues a presigned upload URL and non-guessable storage key for direct client-to-R2 upload.
 */
export async function getMediaUploadUrlAction(input: {
  filename: string;
  mimeType: string;
  size: number;
}): Promise<ActionResult<{ uploadUrl: string; storageKey: string; publicUrl: string }>> {
  await requireRole("ADMIN", "EDITOR");

  const parsed = requestUploadUrlSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid file upload parameters",
      },
    };
  }

  const { filename, mimeType } = parsed.data;
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const ext = path.extname(filename).toLowerCase().replace(/^\./, "") || "bin";
  const uniqueId = crypto.randomUUID();
  const storageKey = `media/${year}/${month}/${uniqueId}.${ext}`;

  try {
    const uploadUrl = await generateUploadUrl(storageKey, mimeType);
    const publicUrl = getPublicMediaUrl(storageKey);

    return {
      ok: true,
      data: { uploadUrl, storageKey, publicUrl },
    };
  } catch (error) {
    console.error("[Media] Failed to generate presigned upload URL:", error);
    return {
      ok: false,
      error: {
        code: "UPLOAD_URL_ERROR",
        message: "Failed to generate upload URL. Check storage configuration.",
      },
    };
  }
}

/**
 * Step 2: Finalizes direct upload by verifying magic bytes on R2, validating alt-text, and creating DB record.
 */
export async function finalizeMediaUploadAction(input: {
  storageKey: string;
  filename: string;
  mimeType: string;
  size: number;
  altText?: string | null;
  width?: number | null;
  height?: number | null;
}): Promise<ActionResult<{ id: string; url: string; altText: string | null }>> {
  const actorId = await requireRole("ADMIN", "EDITOR");

  const parsed = finalizeMediaSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid media finalization data",
      },
    };
  }

  const { storageKey, filename, mimeType, size, altText, width, height } = parsed.data;

  // Verify file signature via magic bytes from R2
  try {
    const headerBytes = await fetchR2ObjectBytes(storageKey, 64);
    const isValidSignature = verifyMagicBytes(headerBytes, mimeType);

    if (!isValidSignature) {
      // Abort and purge the invalid file from R2
      await deleteR2Object(storageKey).catch(() => {});
      return {
        ok: false,
        error: {
          code: "INVALID_FILE_SIGNATURE",
          message: "Uploaded file does not match the declared MIME type signature.",
        },
      };
    }
  } catch (error) {
    console.error("[Media] Failed to inspect uploaded file signature:", error);
    return {
      ok: false,
      error: {
        code: "VERIFICATION_FAILED",
        message: "Failed to verify file on storage. Please try uploading again.",
      },
    };
  }

  const mediaType = isAllowedImageMime(mimeType) ? "IMAGE" : "DOCUMENT";
  const publicUrl = getPublicMediaUrl(storageKey);

  try {
    const media = await createMediaRecord({
      type: mediaType,
      filename,
      url: publicUrl,
      storageKey,
      mimeType,
      size,
      altText,
      width,
      height,
    });

    await writeAudit({
      actorId,
      action: "media.upload",
      entityType: "Media",
      entityId: media.id,
      metadata: {
        type: media.type,
        size: media.size,
      },
    });

    revalidatePath("/admin/media");

    return {
      ok: true,
      data: {
        id: media.id,
        url: media.url,
        altText: media.altText,
      },
    };
  } catch (error) {
    console.error("[Media] Failed to create database record:", error);
    return {
      ok: false,
      error: {
        code: "DATABASE_ERROR",
        message: "Failed to save media metadata.",
      },
    };
  }
}

/**
 * Updates alt-text for an existing media item.
 */
export async function updateMediaAltTextAction(
  id: string,
  altText: string
): Promise<ActionResult> {
  const actorId = await requireRole("ADMIN", "EDITOR");

  const parsed = updateAltTextSchema.safeParse({ id, altText });
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message ?? "Invalid alt text",
      },
    };
  }

  try {
    await updateMediaAltText(parsed.data.id, parsed.data.altText);

    await writeAudit({
      actorId,
      action: "media.update",
      entityType: "Media",
      entityId: id,
    });

    revalidatePath("/admin/media");
    return { ok: true, data: undefined };
  } catch (error) {
    console.error("[Media] Failed to update alt text:", error);
    return {
      ok: false,
      error: {
        code: "UPDATE_FAILED",
        message: "Failed to update media alt text.",
      },
    };
  }
}

/**
 * Deletes a media asset with reference protection.
 */
export async function deleteMediaAction(id: string): Promise<ActionResult> {
  const actorId = await requireRole("ADMIN", "EDITOR");

  const result = await deleteMedia(id);
  if (!result.ok) {
    return result;
  }

  await writeAudit({
    actorId,
    action: "media.delete",
    entityType: "Media",
    entityId: id,
  });

  revalidatePath("/admin/media");
  return { ok: true, data: undefined };
}
