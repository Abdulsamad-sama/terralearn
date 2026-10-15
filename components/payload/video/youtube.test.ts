import { describe, expect, it, vi } from "vitest";
import { parseYouTubeUrl } from "@/lib/video/youtube-shared";
import { fetchYouTubeOEmbed, fetchYouTubeThumbnail, YouTubeVideoError } from "@/components/payload/video/youtube";

const parsedVideo = parseYouTubeUrl("https://youtu.be/dQw4w9WgXcQ");

if (!parsedVideo) throw new Error("Expected the fixture URL to parse.");

describe("Payload YouTube ingestion helpers", () => {
  it("calls only the fixed oEmbed endpoint and validates its response", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({
      title: "A video title",
      author_name: "Author",
      thumbnail_url: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
    }), { status: 200, headers: { "Content-Type": "application/json" } }));

    await expect(fetchYouTubeOEmbed(parsedVideo, fetcher)).resolves.toEqual({
      title: "A video title",
      authorName: "Author",
      thumbnailUrl: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
    });
    const [requestedUrl, options] = fetcher.mock.calls[0] ?? [];
    expect(String(requestedUrl)).toBe("https://www.youtube.com/oembed?url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DdQw4w9WgXcQ&format=json");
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

  it("uses hqdefault when maxresdefault is unavailable and validates JPEG bytes", async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(new Response(new Uint8Array([0xff, 0xd8, 0xff, 0x00]), { status: 200 }));

    const thumbnail = await fetchYouTubeThumbnail(parsedVideo.videoId, fetcher);

    expect(thumbnail).toEqual(Buffer.from([0xff, 0xd8, 0xff, 0x00]));
    expect(String(fetcher.mock.calls[0]?.[0])).toContain("/maxresdefault.jpg");
    expect(String(fetcher.mock.calls[1]?.[0])).toContain("/hqdefault.jpg");
    expect(fetcher.mock.calls.every(([, options]) => options?.redirect === "error")).toBe(true);
  });

  it("does not accept a malformed oEmbed payload", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify({ title: "missing fields" }), { status: 200 }));

    await expect(fetchYouTubeOEmbed(parsedVideo, fetcher)).rejects.toMatchObject<Partial<YouTubeVideoError>>({
      code: "network",
    });
  });
});
