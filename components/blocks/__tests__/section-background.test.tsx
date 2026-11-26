// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { SectionShell } from "@/components/blocks/section-shell";
import { resolveColourScheme } from "@/lib/design/colour-scheme";
import type { Media, Video } from "@/payload-types";

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

function mockMatchMedia(matchesReducedMotion: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("prefers-reduced-motion") ? matchesReducedMotion : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe("SectionShell backgrounds", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    mockMatchMedia(false);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it("preserves exact default tone and classes when background is unconfigured", async () => {
    await act(async () => {
      root.render(
        <SectionShell defaultPadding="standard" tone="soft">
          <p>Hello</p>
        </SectionShell>,
      );
    });
    const section = container.querySelector("section");
    expect(section?.className).toBe("bg-soft py-12 md:py-16");
    expect(section?.getAttribute("style")).toBeNull();
  });

  it("renders theme colour and custom colour backgrounds", async () => {
    const scheme = resolveColourScheme({
      primary: { name: "Primary", hex: "#1b4332" },
    });

    await act(async () => {
      root.render(
        <SectionShell
          defaultPadding="standard"
          tone="soft"
          colourScheme={scheme}
          background={{ type: "theme", themeColor: "primary", textTone: "light" }}
        >
          <button type="button">Action</button>
        </SectionShell>,
      );
    });

    const section = container.querySelector("section") as HTMLElement;
    expect(section.style.backgroundColor).toBe("#1b4332");
    expect(section.className).toContain("text-paper");
    expect(section.className).not.toContain("bg-soft");
  });

  it("renders image background with overlay without blocking section interactions", async () => {
    const image = { id: 1, url: "/api/media/file/bg.jpg", altText: "BG" } as Media;

    await act(async () => {
      root.render(
        <SectionShell
          defaultPadding="standard"
          background={{
            type: "image",
            image,
            overlayEnabled: true,
            overlayColor: "#000000",
            overlayOpacity: 50,
          }}
        >
          <button type="button">Clickable</button>
        </SectionShell>,
      );
    });

    const bgEl = container.querySelector('[data-testid="section-background-image"]');
    const overlayEl = container.querySelector('[data-testid="section-background-overlay"]');
    expect(bgEl?.className).toContain("pointer-events-none");
    expect(overlayEl?.className).toContain("pointer-events-none");
    expect((overlayEl as HTMLElement)?.style.opacity).toBe("0.5");

    const contentContainer = container.querySelector("section > div:last-child");
    expect(contentContainer?.className).toContain("relative z-10");
  });

  it("renders muted looped video background and respects prefers-reduced-motion", async () => {
    const video = {
      id: 2,
      title: "BG Video",
      slug: "bg-video",
      providerVideoId: "mux123",
      sourceUrl: "https://stream.mux.com/mux123.m3u8",
      _status: "published",
    } as Video;
    const poster = { id: 3, url: "/api/media/file/poster.jpg", altText: "Poster" } as Media;

    await act(async () => {
      root.render(
        <SectionShell
          defaultPadding="standard"
          background={{ type: "video", video, posterImage: poster }}
        >
          <p>Overlay text</p>
        </SectionShell>,
      );
    });

    const videoEl = container.querySelector("video");
    expect(videoEl).not.toBeNull();
    expect(videoEl?.muted).toBe(true);
    expect(videoEl?.loop).toBe(true);
    expect(videoEl?.controls).toBe(false);
    expect(videoEl?.className).toContain("pointer-events-none");

    // Now test prefers-reduced-motion: reduce on a fresh mount -> falls back to poster image, no <video>
    await act(async () => {
      root.unmount();
    });
    root = createRoot(container);
    mockMatchMedia(true);
    await act(async () => {
      root.render(
        <SectionShell
          defaultPadding="standard"
          background={{ type: "video", video, posterImage: poster }}
        >
          <p>Overlay text</p>
        </SectionShell>,
      );
    });

    expect(container.querySelector("video")).toBeNull();
    const imgEl = container.querySelector("img");
    expect(imgEl?.getAttribute("src")).toBe("/api/media/file/poster.jpg");
  });
});

