import { describe, it, expect } from "vitest";
import { parseYouTubeUrl, buildYouTubeEmbedUrl } from "@/lib/video/youtube";

describe("YouTube URL Parser & Embed Utilities", () => {
  it("parses standard watch URLs", () => {
    const res = parseYouTubeUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(res).not.toBeNull();
    expect(res?.videoId).toBe("dQw4w9WgXcQ");
    expect(res?.isShort).toBe(false);
    expect(res?.canonicalUrl).toBe("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
  });

  it("parses watch URLs with extra query params (timestamps, etc.)", () => {
    const res = parseYouTubeUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s&feature=shared");
    expect(res).not.toBeNull();
    expect(res?.videoId).toBe("dQw4w9WgXcQ");
    expect(res?.isShort).toBe(false);
  });

  it("parses short share URLs (youtu.be)", () => {
    const res = parseYouTubeUrl("https://youtu.be/dQw4w9WgXcQ?si=abcdef12345");
    expect(res).not.toBeNull();
    expect(res?.videoId).toBe("dQw4w9WgXcQ");
    expect(res?.isShort).toBe(false);
  });

  it("parses mobile URLs (m.youtube.com)", () => {
    const res = parseYouTubeUrl("https://m.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(res).not.toBeNull();
    expect(res?.videoId).toBe("dQw4w9WgXcQ");
    expect(res?.isShort).toBe(false);
  });

  it("parses embed URLs", () => {
    const res = parseYouTubeUrl("https://www.youtube.com/embed/dQw4w9WgXcQ");
    expect(res).not.toBeNull();
    expect(res?.videoId).toBe("dQw4w9WgXcQ");
    expect(res?.isShort).toBe(false);
  });

  it("identifies and parses YouTube Shorts URLs", () => {
    const res = parseYouTubeUrl("https://www.youtube.com/shorts/dQw4w9WgXcQ");
    expect(res).not.toBeNull();
    expect(res?.videoId).toBe("dQw4w9WgXcQ");
    expect(res?.isShort).toBe(true);
    expect(res?.canonicalUrl).toBe("https://www.youtube.com/shorts/dQw4w9WgXcQ");
  });

  it("identifies and parses YouTube Shorts with query parameters", () => {
    const res = parseYouTubeUrl("https://youtube.com/shorts/dQw4w9WgXcQ?feature=share");
    expect(res).not.toBeNull();
    expect(res?.videoId).toBe("dQw4w9WgXcQ");
    expect(res?.isShort).toBe(true);
  });

  it("accepts raw 11-character video IDs directly", () => {
    const res = parseYouTubeUrl("dQw4w9WgXcQ");
    expect(res).not.toBeNull();
    expect(res?.videoId).toBe("dQw4w9WgXcQ");
    expect(res?.isShort).toBe(false);
  });

  it("returns null for non-YouTube URLs", () => {
    expect(parseYouTubeUrl("https://vimeo.com/123456789")).toBeNull();
    expect(parseYouTubeUrl("https://example.com/video.mp4")).toBeNull();
    expect(parseYouTubeUrl("not-a-url")).toBeNull();
    expect(parseYouTubeUrl("")).toBeNull();
  });

  it("builds privacy-preserving embed URLs with rel=0", () => {
    const embed = buildYouTubeEmbedUrl("dQw4w9WgXcQ");
    expect(embed).toContain("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
    expect(embed).toContain("rel=0");
    expect(embed).toContain("modestbranding=1");
    expect(embed).not.toContain("autoplay=1");
  });

  it("forces mute when autoplay is enabled to respect browser policy", () => {
    const embed = buildYouTubeEmbedUrl("dQw4w9WgXcQ", { autoplay: true });
    expect(embed).toContain("autoplay=1");
    expect(embed).toContain("mute=1");
  });
});
