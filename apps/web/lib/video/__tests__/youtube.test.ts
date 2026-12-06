import { describe, it, expect } from "vitest";
import { parseYouTubeUrl, buildYouTubeEmbedUrl } from "@/lib/video/youtube";

describe("YouTube URL Parser & Embed Utilities", () => {
  // --- Standard URL Parsing ---

  it("parses standard watch URLs", () => {
    const res = parseYouTubeUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(res).not.toBeNull();
    expect(res?.videoId).toBe("dQw4w9WgXcQ");
    expect(res?.isShort).toBe(false);
    expect(res?.canonicalUrl).toBe("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
  });

  it("parses watch URLs with extra query params (timestamps, etc.)", () => {
    const res = parseYouTubeUrl(
      "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s&feature=shared"
    );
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

  it("parses live URLs (youtube.com/live/)", () => {
    const res = parseYouTubeUrl("https://www.youtube.com/live/dQw4w9WgXcQ");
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

  // --- Security Attack Vector Tests ---

  it("rejects lookalike host: youtube.com.attacker.com", () => {
    expect(
      parseYouTubeUrl("https://youtube.com.attacker.com/watch?v=dQw4w9WgXcQ")
    ).toBeNull();
  });

  it("rejects lookalike host: notyoutube.com", () => {
    expect(
      parseYouTubeUrl("https://notyoutube.com/watch?v=dQw4w9WgXcQ")
    ).toBeNull();
  });

  it("rejects unapproved YouTube subdomains, userinfo, HTTP, and nonstandard ports", () => {
    expect(parseYouTubeUrl("https://evil.youtube.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(parseYouTubeUrl("https://www.youtu.be/dQw4w9WgXcQ")).toBeNull();
    expect(parseYouTubeUrl("https://user@youtube.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(parseYouTubeUrl("http://youtube.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(parseYouTubeUrl("https://youtube.com:8443/watch?v=dQw4w9WgXcQ")).toBeNull();
  });

  it("rejects userinfo credential trick (youtube.com@attacker.com)", () => {
    // URL.hostname resolves the host as attacker.com, not youtube.com
    expect(
      parseYouTubeUrl("https://youtube.com@attacker.com/watch?v=dQw4w9WgXcQ")
    ).toBeNull();
  });

  it("rejects javascript pseudo-protocol", () => {
    expect(parseYouTubeUrl("javascript:alert(1)")).toBeNull();
  });

  it("rejects non-YouTube providers (Vimeo, TikTok, Dailymotion)", () => {
    expect(parseYouTubeUrl("https://vimeo.com/123456789")).toBeNull();
    expect(
      parseYouTubeUrl("https://tiktok.com/@user/video/12345678901234567890")
    ).toBeNull();
    expect(parseYouTubeUrl("https://dailymotion.com/video/x12345")).toBeNull();
  });

  it("rejects ID with only 10 characters (too short)", () => {
    expect(
      parseYouTubeUrl("https://www.youtube.com/watch?v=dQw4w9WgXc")
    ).toBeNull();
  });

  it("rejects ID with 12 characters (too long)", () => {
    expect(
      parseYouTubeUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQQ")
    ).toBeNull();
  });

  it("rejects IDs with invalid characters ($, !, spaces)", () => {
    expect(
      parseYouTubeUrl("https://www.youtube.com/watch?v=dQw4w9WgX$Q")
    ).toBeNull();
    expect(
      parseYouTubeUrl("https://www.youtube.com/watch?v=dQw4w9WgX!Q")
    ).toBeNull();
    expect(
      parseYouTubeUrl("https://www.youtube.com/watch?v=dQw4 9WgXcQ")
    ).toBeNull();
  });

  it("rejects empty string and whitespace-only input", () => {
    expect(parseYouTubeUrl("")).toBeNull();
    expect(parseYouTubeUrl("   ")).toBeNull();
  });

  it("rejects general non-YouTube and malformed URLs", () => {
    expect(parseYouTubeUrl("https://example.com/video.mp4")).toBeNull();
    expect(parseYouTubeUrl("not-a-url")).toBeNull();
  });

  // --- Embed URL Builder Tests ---

  it("builds privacy-preserving embed URLs with rel=0 and youtube-nocookie.com", () => {
    const embed = buildYouTubeEmbedUrl("dQw4w9WgXcQ");
    expect(embed).toContain("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
    expect(embed).toContain("rel=0");
    expect(embed).toContain("modestbranding=1");
    expect(embed).not.toContain("autoplay=1");
  });

  it("forces mute when autoplay is enabled to respect browser autoplay policy", () => {
    const embed = buildYouTubeEmbedUrl("dQw4w9WgXcQ", { autoplay: true });
    expect(embed).toContain("autoplay=1");
    expect(embed).toContain("mute=1");
  });
});
