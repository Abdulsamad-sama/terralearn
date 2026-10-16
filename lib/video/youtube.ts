import "server-only";
import crypto from "crypto";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getR2Client, getPublicMediaUrl } from "@/lib/r2";
import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { verifyMagicBytes, detectMimeFromBytes } from "@/lib/validations/media";

export {
  parseYouTubeUrl,
  buildYouTubeEmbedUrl,
  YOUTUBE_ID_REGEX,
} from "./youtube-shared";
export type { ParsedYouTubeVideo, YouTubeOEmbedData } from "./youtube-shared";
import { parseYouTubeUrl } from "./youtube-shared";
import type { YouTubeOEmbedData } from "./youtube-shared";

/**
 * Fetches video metadata via YouTube oEmbed API.
 * Returns null if unavailable or error occurs, logging a warning without blocking callers.
 */
export async function fetchYouTubeOEmbed(urlOrVideoId: string): Promise<YouTubeOEmbedData | null> {
  const parsed = parseYouTubeUrl(urlOrVideoId);
  if (!parsed) {
    console.warn("[YouTube oEmbed] Invalid YouTube URL or video ID:", urlOrVideoId);
    return null;
  }

  const endpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(
    `https://www.youtube.com/watch?v=${parsed.videoId}`
  )}&format=json`;

  try {
    const res = await fetch(endpoint, {
      headers: {
        Accept: "application/json",
      },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      console.warn(
        `[YouTube oEmbed] Fetch failed with status ${res.status} for ${parsed.videoId}`
      );
      return null;
    }

    const data = (await res.json()) as {
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
    };

    return {
      title: (data.title || "").trim(),
      authorName: (data.author_name || "").trim(),
      thumbnailUrl: (data.thumbnail_url || "").trim(),
    };
  } catch (err) {
    console.warn(
      `[YouTube oEmbed] Unexpected error fetching metadata for ${parsed.videoId}:`,
      err
    );
    return null;
  }
}

/**
 * Downloads a YouTube video's thumbnail and stores it in Cloudflare R2,
 * registering it in the Media Library.
 * If fetching or storage fails, logs a warning and returns null without blocking video creation.
 */
export async function copyExternalThumbnailToR2(
  thumbnailUrl: string,
  options: {
    title?: string;
    altText?: string;
  } = {}
): Promise<{ id: string; url: string; altText: string } | null> {
  if (!thumbnailUrl || typeof thumbnailUrl !== "string") return null;

  try {
    const res = await fetch(thumbnailUrl);
    if (!res.ok) {
      console.warn(`[Thumbnail Copy] Failed to download thumbnail from ${thumbnailUrl}`);
      return null;
    }

    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const bytes = new Uint8Array(arrayBuffer);

    const detectedMime = detectMimeFromBytes(bytes) || "image/jpeg";
    if (!verifyMagicBytes(bytes, detectedMime)) {
      console.warn("[Thumbnail Copy] Magic byte validation failed for thumbnail");
      return null;
    }

    const extension = detectedMime === "image/png" ? "png" : detectedMime === "image/webp" ? "webp" : "jpg";
    const storageKey = `media/thumbnails/${crypto.randomUUID()}.${extension}`;

    const client = getR2Client();
    await client.send(
      new PutObjectCommand({
        Bucket: env.R2_BUCKET_NAME,
        Key: storageKey,
        Body: buffer,
        ContentType: detectedMime,
      })
    );

    const publicUrl = getPublicMediaUrl(storageKey);
    const altText =
      options.altText ||
      (options.title ? `Thumbnail for ${options.title}` : "Video thumbnail");

    const media = await prisma.media.create({
      data: {
        type: "IMAGE",
        filename: `youtube-thumb-${Date.now()}.${extension}`,
        url: publicUrl,
        storageKey,
        mimeType: detectedMime,
        size: buffer.length,
        altText,
      },
    });

    return {
      id: media.id,
      url: media.url,
      altText: media.altText || altText,
    };
  } catch (err) {
    console.warn("[Thumbnail Copy] Failed to store external thumbnail in R2:", err);
    return null;
  }
}
