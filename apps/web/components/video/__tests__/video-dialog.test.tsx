// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { VideoDialog } from "../video-dialog";

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("@/components/admin/video-player", () => ({
  VideoPlayer: ({
    muxPlaybackId,
    youtubeVideoId,
    title,
  }: {
    muxPlaybackId?: string | null;
    youtubeVideoId?: string | null;
    title?: string;
  }) => (
    <div data-testid="mock-video-player">
      <span data-testid="player-title">{title}</span>
      <span data-testid="player-mux">{muxPlaybackId ?? "none"}</span>
      <span data-testid="player-yt">{youtubeVideoId ?? "none"}</span>
    </div>
  ),
}));

describe("VideoDialog", () => {
  let container: HTMLDivElement;
  let root: Root;

  const baseVideo = {
    id: 1,
    title: "Saving the Mangroves",
    slug: "saving-the-mangroves",
    description: "A story about coastal restoration in Nigeria.",
    providerVideoId: "yt123456789",
    sourceUrl: "https://www.youtube.com/watch?v=yt123456789",
    isShort: false,
  };

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it("renders nothing into the DOM when open is false", async () => {
    await act(async () => {
      root.render(
        <VideoDialog video={baseVideo} open={false} onOpenChange={vi.fn()} />,
      );
    });

    expect(document.querySelector('[data-testid="mock-video-player"]')).toBeNull();
  });

  it("renders title, description and YouTube player when open", async () => {
    await act(async () => {
      root.render(
        <VideoDialog video={baseVideo} open={true} onOpenChange={vi.fn()} />,
      );
    });

    expect(document.body.textContent).toContain("Saving the Mangroves");
    expect(document.body.textContent).toContain(
      "A story about coastal restoration in Nigeria.",
    );

    const player = document.querySelector('[data-testid="mock-video-player"]');
    expect(player).not.toBeNull();
    const ytSpan = document.querySelector('[data-testid="player-yt"]');
    expect(ytSpan?.textContent).toBe("yt123456789");
    const muxSpan = document.querySelector('[data-testid="player-mux"]');
    expect(muxSpan?.textContent).toBe("none");

    const link = document.querySelector('a[href="/explore/saving-the-mangroves"]');
    expect(link).not.toBeNull();
  });

  it("renders Mux playback ID when video is from Mux", async () => {
    const muxVideo = {
      ...baseVideo,
      providerVideoId: "mux-playback-999",
      sourceUrl: "https://stream.mux.com/mux-playback-999.m3u8",
    };

    await act(async () => {
      root.render(
        <VideoDialog video={muxVideo} open={true} onOpenChange={vi.fn()} />,
      );
    });

    const muxSpan = document.querySelector('[data-testid="player-mux"]');
    expect(muxSpan?.textContent).toBe("mux-playback-999");
    const ytSpan = document.querySelector('[data-testid="player-yt"]');
    expect(ytSpan?.textContent).toBe("none");
  });
});
