import { z } from "zod";
import { verifyMagicBytes } from "@/lib/validations/media";
import type { ParsedYouTubeVideo, YouTubeOEmbedData } from "@/lib/video/youtube-shared";

export const YOUTUBE_REQUEST_TIMEOUT_MS = 3_000;
export const YOUTUBE_THUMBNAIL_MAX_BYTES = 4 * 1024 * 1024;
export const YOUTUBE_THUMBNAIL_MIN_BYTES = 4_000;

export const YOUTUBE_THUMBNAIL_QUALITIES = [
  "maxresdefault",
  "sddefault",
  "hqdefault",
  "mqdefault",
] as const;

export const YOUTUBE_THUMBNAIL_HOSTS = [
  "i.ytimg.com",
  "img.youtube.com",
] as const;

export type YouTubeThumbnailQuality = (typeof YOUTUBE_THUMBNAIL_QUALITIES)[number];
export type YouTubeThumbnailHost = (typeof YOUTUBE_THUMBNAIL_HOSTS)[number];
export type YouTubeThumbnailFailureReason =
  | "not_found"
  | "too_small"
  | "not_jpeg"
  | "timeout"
  | "network";

export type FetchYouTubeThumbnailResult =
  | { buffer: Buffer; quality: YouTubeThumbnailQuality; host: YouTubeThumbnailHost }
  | { reason: YouTubeThumbnailFailureReason };

export type YouTubeVideoErrorCode = "private-or-embeds-disabled" | "not-found" | "network";

export class YouTubeVideoError extends Error {
  constructor(readonly code: YouTubeVideoErrorCode, message: string) {
    super(message);
    this.name = "YouTubeVideoError";
  }
}

const oEmbedSchema = z.object({
  title: z.string().trim().min(1).max(255),
  author_name: z.string().trim().min(1),
  thumbnail_url: z.string().url(),
});

export async function fetchYouTubeOEmbed(
  parsed: ParsedYouTubeVideo,
  fetcher: typeof fetch = fetch,
): Promise<YouTubeOEmbedData> {
  const fixedUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(parsed.videoId)}`;
  const endpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(fixedUrl)}&format=json`;

  let response: Response;
  try {
    response = await fetcher(endpoint, {
      headers: { Accept: "application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(YOUTUBE_REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new YouTubeVideoError("network", "Could not verify this YouTube video. Try again shortly.");
  }

  if (response.status === 401 || response.status === 403) {
    throw new YouTubeVideoError("private-or-embeds-disabled", "This YouTube video is private or embedding is disabled.");
  }
  if (response.status === 404) {
    throw new YouTubeVideoError("not-found", "This YouTube video could not be found.");
  }
  if (!response.ok) {
    throw new YouTubeVideoError("network", "Could not verify this YouTube video. Try again shortly.");
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new YouTubeVideoError("network", "YouTube returned invalid video metadata.");
  }

  const metadata = oEmbedSchema.safeParse(body);
  if (!metadata.success) {
    throw new YouTubeVideoError("network", "YouTube returned invalid video metadata.");
  }

  return {
    title: metadata.data.title,
    authorName: metadata.data.author_name,
    thumbnailUrl: metadata.data.thumbnail_url,
  };
}

async function readCappedBody(response: Response, maxBytes: number): Promise<Buffer | null> {
  if (response.body === null) return null;
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  return Buffer.concat(chunks.map((chunk) => Buffer.from(chunk)), totalBytes);
}

function isTimeoutError(error: unknown): boolean {
  return error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
}

async function tryFetchCandidate(
  url: string,
  fetcher: typeof fetch,
): Promise<{ buffer: Buffer } | { reason: YouTubeThumbnailFailureReason }> {
  let response: Response;
  try {
    response = await fetcher(url, {
      redirect: "error",
      signal: AbortSignal.timeout(YOUTUBE_REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    return { reason: isTimeoutError(error) ? "timeout" : "network" };
  }

  if (response.status === 404) return { reason: "not_found" };
  if (!response.ok) return { reason: "network" };

  const declaredSize = Number(response.headers.get("content-length"));
  if (Number.isFinite(declaredSize) && declaredSize > YOUTUBE_THUMBNAIL_MAX_BYTES) {
    return { reason: "network" };
  }

  let buffer: Buffer | null;
  try {
    buffer = await readCappedBody(response, YOUTUBE_THUMBNAIL_MAX_BYTES);
  } catch (error) {
    return { reason: isTimeoutError(error) ? "timeout" : "network" };
  }

  if (!buffer) return { reason: "network" };
  if (buffer.byteLength < YOUTUBE_THUMBNAIL_MIN_BYTES) return { reason: "too_small" };
  if (!verifyMagicBytes(new Uint8Array(buffer), "image/jpeg")) return { reason: "not_jpeg" };

  return { buffer };
}

export async function fetchYouTubeThumbnail(
  videoId: string,
  fetcher: typeof fetch = fetch,
): Promise<FetchYouTubeThumbnailResult> {
  let lastReason: YouTubeThumbnailFailureReason = "not_found";
  const encodedId = encodeURIComponent(videoId);

  for (const host of YOUTUBE_THUMBNAIL_HOSTS) {
    for (const quality of YOUTUBE_THUMBNAIL_QUALITIES) {
      const url = `https://${host}/vi/${encodedId}/${quality}.jpg`;
      const attempt = await tryFetchCandidate(url, fetcher);
      if ("buffer" in attempt) {
        return { buffer: attempt.buffer, quality, host };
      }
      lastReason = attempt.reason;
    }
  }

  return { reason: lastReason };
}
