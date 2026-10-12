import "server-only";
import crypto from "crypto";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getR2Client, getPublicMediaUrl } from "@/lib/r2";
import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { verifyMagicBytes, detectMimeFromBytes } from "@/lib/validations/media";

export interface ParsedYouTubeVideo {
  videoId: string;
  isShort: boolean;
  canonicalUrl: string;
}

export interface YouTubeOEmbedData {
  title: string;
  authorName: string;
  thumbnailUrl: string;
}

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Parses a YouTube URL across standard watch URLs, short links, embed URLs, and Shorts.
 * Returns null if the URL cannot be parsed or the extracted video ID is invalid.
 */
export function parseYouTubeUrl(rawUrl: string): ParsedYouTubeVideo | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;

  try {
    const trimmed = rawUrl.trim();
    // Allow passing a raw 11-char ID directly
    if (YOUTUBE_ID_REGEX.test(trimmed)) {
      return {
        videoId: trimmed,
        isShort: false,
        canonicalUrl: `https://www.youtube.com/watch?v=${trimmed}`,
      };
    }

    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    const pathname = parsed.pathname;

    let videoId: string | null = null;
    let isShort = false;

    if (host === "youtu.be" || host.endsWith(".youtu.be")) {
      // e.g. https://youtu.be/<id>
      videoId = pathname.slice(1).split("/")[0] ?? null;
    } else if (
      host === "youtube.com" ||
      host === "www.youtube.com" ||
      host === "m.youtube.com" ||
      host.endsWith(".youtube.com")
    ) {
      if (pathname === "/watch") {
        videoId = parsed.searchParams.get("v");
      } else if (pathname.startsWith("/shorts/")) {
        // e.g. https://www.youtube.com/shorts/<id>
        videoId = pathname.slice("/shorts/".length).split("/")[0] ?? null;
        isShort = true;
      } else if (pathname.startsWith("/embed/")) {
        // e.g. https://www.youtube.com/embed/<id>
        videoId = pathname.slice("/embed/".length).split("/")[0] ?? null;
      }
    }

    if (!videoId || !YOUTUBE_ID_REGEX.test(videoId)) {
      return null;
    }

    return {
      videoId,
      isShort,
      canonicalUrl: isShort
        ? `https://www.youtube.com/shorts/${videoId}`
        : `https://www.youtube.com/watch?v=${videoId}`,
    };
  } catch {
    return null;
  }
}

/**
 * Builds privacy-enhanced embed URL for YouTube.
 * Uses youtube-nocookie.com, rel=0, and prevents non-muted autoplay.
 */
export function buildYouTubeEmbedUrl(
  videoId: string,
  options: {
    autoplay?: boolean;
    muted?: boolean;
    controls?: boolean;
  } = {}
): string {
  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    enablejsapi: "1",
    playsinline: "1",
  });

  if (options.autoplay) {
    params.set("autoplay", "1");
    // Autoplay requires mute for browser autoplay policies
    params.set("mute", "1");
  } else if (options.muted) {
    params.set("mute", "1");
  }

  if (options.controls === false) {
    params.set("controls", "0");
  }

  return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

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
