import { z } from "zod";
import { verifyMagicBytes } from "@/lib/validations/media";
import type { ParsedYouTubeVideo, YouTubeOEmbedData } from "@/lib/video/youtube-shared";

export const YOUTUBE_REQUEST_TIMEOUT_MS = 3_000;
export const YOUTUBE_THUMBNAIL_MAX_BYTES = 4 * 1024 * 1024;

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

export async function fetchYouTubeThumbnail(
  videoId: string,
  fetcher: typeof fetch = fetch,
): Promise<Buffer | null> {
  for (const quality of ["maxresdefault", "hqdefault"] as const) {
    const url = `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/${quality}.jpg`;
    try {
      const response = await fetcher(url, {
        redirect: "error",
        signal: AbortSignal.timeout(YOUTUBE_REQUEST_TIMEOUT_MS),
      });
      if (!response.ok) continue;

      const declaredSize = Number(response.headers.get("content-length"));
      if (Number.isFinite(declaredSize) && declaredSize > YOUTUBE_THUMBNAIL_MAX_BYTES) continue;

      const buffer = await readCappedBody(response, YOUTUBE_THUMBNAIL_MAX_BYTES);
      if (buffer && verifyMagicBytes(new Uint8Array(buffer), "image/jpeg")) return buffer;
    } catch {
      // Try the standard fallback thumbnail after a missing, oversized, or invalid image.
    }
  }

  return null;
}
