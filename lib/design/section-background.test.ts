import { describe, expect, it } from "vitest";
import { resolveColourScheme } from "@/lib/design/colour-scheme";
import { resolveSectionBackground } from "@/lib/design/section-background";
import type { Media, Video } from "@/payload-types";

const mockMedia = (url: string): Media =>
  ({
    id: 1,
    url,
    altText: "Sample",
    updatedAt: "2026-01-01T00:00:00.000Z",
    createdAt: "2026-01-01T00:00:00.000Z",
  }) as Media;

const mockVideo = (overrides: Partial<Video>): Video =>
  ({
    id: 10,
    title: "Test Video",
    slug: "test-video",
    youtubeUrl: "https://youtu.be/abcdefghijk",
    providerVideoId: "abcdefghijk",
    sourceUrl: "https://www.youtube.com/watch?v=abcdefghijk",
    thumbnailStatus: "available",
    sortOrder: 0,
    _status: "published",
    updatedAt: "2026-01-01T00:00:00.000Z",
    createdAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  }) as Video;

describe("resolveSectionBackground", () => {
  it("returns inactive when background is missing or type is none", () => {
    expect(resolveSectionBackground(undefined).isActive).toBe(false);
    expect(resolveSectionBackground(null).isActive).toBe(false);
    expect(resolveSectionBackground({ type: "none" }).isActive).toBe(false);
  });

  it("resolves theme colour from Site Settings colourScheme and handles missing references", () => {
    const scheme = resolveColourScheme({
      customColors: [{ key: "custom-earth", name: "Earth", hex: "#8b5e3c" }],
    });

    const themeBg = resolveSectionBackground(
      { type: "theme", themeColor: "custom-earth", textTone: "light" },
      scheme,
    );
    expect(themeBg.isActive).toBe(true);
    expect(themeBg.overridesDefaultTone).toBe(true);
    expect(themeBg.sectionStyle).toEqual({ backgroundColor: "#8b5e3c" });
    expect(themeBg.sectionClassName).toContain("text-paper");

    // Deleted or missing reference falls back gracefully
    const missingRef = resolveSectionBackground(
      { type: "theme", themeColor: "non-existent" },
      scheme,
    );
    expect(missingRef.isActive).toBe(false);
  });

  it("resolves valid custom HEX colour and rejects invalid HEX", () => {
    const valid = resolveSectionBackground({
      type: "custom",
      customColor: "#123456",
      textColor: "#fefefe",
    });
    expect(valid.isActive).toBe(true);
    expect(valid.sectionStyle).toEqual({ backgroundColor: "#123456", color: "#fefefe" });

    const invalid = resolveSectionBackground({
      type: "custom",
      customColor: "not-a-color",
    });
    expect(invalid.isActive).toBe(false);
  });

  it("resolves image background with size, position, repeat, attachment, and overlay", () => {
    const bg = resolveSectionBackground({
      type: "image",
      image: mockMedia("/api/media/file/forest.jpg"),
      size: "contain",
      position: "top",
      repeat: "no-repeat",
      attachment: "fixed",
      overlayEnabled: true,
      overlayColor: "#000000",
      overlayOpacity: 60,
      gradientOverlay: "bottom-to-top",
    });

    expect(bg.isActive).toBe(true);
    expect(bg.hasMediaLayer).toBe(true);
    expect(bg.imageStyle).toEqual({
      backgroundImage: 'url("/api/media/file/forest.jpg")',
      backgroundSize: "contain",
      backgroundPosition: "top",
      backgroundRepeat: "no-repeat",
      backgroundAttachment: "fixed",
    });
    expect(bg.overlayStyle).toEqual({
      backgroundImage: "linear-gradient(to top, #000000, transparent)",
      opacity: 0.6,
    });
  });

  it("resolves YouTube and Mux video backgrounds and falls back to poster when unavailable", () => {
    const yt = resolveSectionBackground({
      type: "video",
      video: mockVideo({}),
      posterImage: mockMedia("/api/media/file/poster.jpg"),
    });
    expect(yt.isActive).toBe(true);
    expect(yt.videoPlayback?.kind).toBe("youtube");
    expect(yt.videoPlayback?.src).toContain("autoplay=1");
    expect(yt.videoPlayback?.src).toContain("mute=1");
    expect(yt.videoPlayback?.src).toContain("loop=1");
    expect(yt.posterUrl).toBe("/api/media/file/poster.jpg");

    const mux = resolveSectionBackground({
      type: "video",
      video: mockVideo({
        providerVideoId: "muxplay123",
        sourceUrl: "https://stream.mux.com/muxplay123.m3u8",
      }),
    });
    expect(mux.videoPlayback).toEqual({
      kind: "direct",
      src: "https://stream.mux.com/muxplay123.m3u8",
    });

    // Draft / unavailable video with poster falls back to poster only
    const draftWithPoster = resolveSectionBackground({
      type: "video",
      video: mockVideo({ _status: "draft" }),
      posterImage: mockMedia("/api/media/file/fallback.jpg"),
    });
    expect(draftWithPoster.isActive).toBe(true);
    expect(draftWithPoster.videoPlayback).toBeNull();
    expect(draftWithPoster.posterUrl).toBe("/api/media/file/fallback.jpg");

    // Missing video & missing poster -> inactive
    const emptyVideo = resolveSectionBackground({
      type: "video",
      video: null,
      posterImage: null,
    });
    expect(emptyVideo.isActive).toBe(false);
  });
});

