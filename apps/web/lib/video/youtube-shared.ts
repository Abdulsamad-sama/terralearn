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

export const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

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
    if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.port) return null;

    let videoId: string | null = null;
    let isShort = false;

    if (host === "youtu.be") {
      // e.g. https://youtu.be/<id>
      videoId = pathname.slice(1).split("/")[0] ?? null;
    } else if (
      host === "youtube.com" ||
      host === "www.youtube.com" ||
      host === "m.youtube.com"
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
      } else if (pathname.startsWith("/live/")) {
        // e.g. https://www.youtube.com/live/<id>
        videoId = pathname.slice("/live/".length).split("/")[0] ?? null;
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
