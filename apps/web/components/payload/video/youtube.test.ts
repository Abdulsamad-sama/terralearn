import { describe, expect, it, vi } from "vitest";
import { parseYouTubeUrl } from "@/lib/video/youtube-shared";
import {
  fetchYouTubeOEmbed,
  fetchYouTubeThumbnail,
  YOUTUBE_THUMBNAIL_MIN_BYTES,
  YouTubeVideoError,
} from "@/components/payload/video/youtube";

const parsedVideo = parseYouTubeUrl("https://youtu.be/dQw4w9WgXcQ");

if (!parsedVideo) throw new Error("Expected the fixture URL to parse.");

function makeValidJpeg(size = YOUTUBE_THUMBNAIL_MIN_BYTES + 128): Uint8Array {
  const bytes = new Uint8Array(size);
  bytes[0] = 0xff;
  bytes[1] = 0xd8;
  bytes[2] = 0xff;
  return bytes;
}

describe("Payload YouTube ingestion helpers", () => {
  it("calls only the fixed oEmbed endpoint and validates its response", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          title: "A video title",
          author_name: "Author",
          thumbnail_url: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    await expect(fetchYouTubeOEmbed(parsedVideo, fetcher)).resolves.toEqual({
      title: "A video title",
      authorName: "Author",
      thumbnailUrl: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
    });
    const [requestedUrl, options] = fetcher.mock.calls[0] ?? [];
    expect(String(requestedUrl)).toBe(
      "https://www.youtube.com/oembed?url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DdQw4w9WgXcQ&format=json",
    );
    expect(options?.redirect).toBe("error");
    expect(options?.signal).toBeInstanceOf(AbortSignal);
  });

  it("distinguishes private or non-embeddable videos from missing videos", async () => {
    const privateFetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 403 }));
    const missingFetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 404 }));

    await expect(fetchYouTubeOEmbed(parsedVideo, privateFetcher)).rejects.toMatchObject<Partial<YouTubeVideoError>>({
      code: "private-or-embeds-disabled",
    });
    await expect(fetchYouTubeOEmbed(parsedVideo, missingFetcher)).rejects.toMatchObject<Partial<YouTubeVideoError>>({
      code: "not-found",
    });
  });

  it("falls back from maxresdefault 404 to sddefault on i.ytimg.com", async () => {
    const validJpeg = makeValidJpeg();
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(new Response(new Uint8Array(validJpeg), { status: 200 }));

    const result = await fetchYouTubeThumbnail(parsedVideo.videoId, fetcher);

    expect(result).toEqual({
      buffer: Buffer.from(validJpeg),
      quality: "sddefault",
      host: "i.ytimg.com",
    });
    expect(String(fetcher.mock.calls[0]?.[0])).toBe("https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg");
    expect(String(fetcher.mock.calls[1]?.[0])).toBe("https://i.ytimg.com/vi/dQw4w9WgXcQ/sddefault.jpg");
    expect(fetcher.mock.calls.every(([, options]) => options?.redirect === "error")).toBe(true);
  });

  it("rejects placeholder images smaller than YOUTUBE_THUMBNAIL_MIN_BYTES and continues to hqdefault", async () => {
    const placeholder = makeValidJpeg(YOUTUBE_THUMBNAIL_MIN_BYTES - 1);
    const validJpeg = makeValidJpeg();
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(new Uint8Array(placeholder), { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(new Response(new Uint8Array(validJpeg), { status: 200 }));

    const result = await fetchYouTubeThumbnail(parsedVideo.videoId, fetcher);

    expect(result).toEqual({
      buffer: Buffer.from(validJpeg),
      quality: "hqdefault",
      host: "i.ytimg.com",
    });
    expect(String(fetcher.mock.calls[2]?.[0])).toBe("https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg");
  });

  it("tries img.youtube.com after i.ytimg.com and returns a failure reason when all hosts fail", async () => {
    const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => new Response(null, { status: 404 }));

    const result = await fetchYouTubeThumbnail(parsedVideo.videoId, fetcher);

    expect(result).toEqual({ reason: "not_found" });
    expect(fetcher).toHaveBeenCalledTimes(8);
    expect(String(fetcher.mock.calls[0]?.[0])).toContain("https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg");
    expect(String(fetcher.mock.calls[4]?.[0])).toContain("https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg");
    expect(String(fetcher.mock.calls[7]?.[0])).toContain("https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg");
  });

  it("does not accept a malformed oEmbed payload", async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(JSON.stringify({ title: "missing fields" }), { status: 200 }));

    await expect(fetchYouTubeOEmbed(parsedVideo, fetcher)).rejects.toMatchObject<Partial<YouTubeVideoError>>({
      code: "network",
    });
  });
});
