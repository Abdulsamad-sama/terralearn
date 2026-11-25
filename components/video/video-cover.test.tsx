// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import type { Media } from "@/payload-types";
import { VideoCover } from "@/components/video/video-cover";
import { SiteBrandProvider } from "@/components/site/site-brand-context";

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

function makeMedia(url: string): Media {
  return {
    id: 1,
    altText: "Cover image",
    url,
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date(0).toISOString(),
  };
}

describe("VideoCover", () => {
  let container: HTMLDivElement;
  let root: Root;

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

  it("renders the branded fallback when cover is null", async () => {
    await act(async () => {
      root.render(
        <SiteBrandProvider value={{ siteName: "TerraLearn", logoUrl: null }}>
          <VideoCover cover={null} title="The River Story" shape="landscape" />
        </SiteBrandProvider>,
      );
    });

    const fallback = container.querySelector('[role="img"][aria-label="The River Story"]');
    expect(fallback).not.toBeNull();
    const logoImg = fallback?.querySelector("img");
    expect(logoImg?.getAttribute("src")).toContain("logo.png");
  });

  it("switches to the branded fallback after an image error event", async () => {
    await act(async () => {
      root.render(
        <SiteBrandProvider value={{ siteName: "TerraLearn", logoUrl: "/custom-logo.png" }}>
          <VideoCover
            cover={makeMedia("https://cdn.example.invalid/broken-thumb.jpg")}
            title="Broken Cover Video"
            shape="short"
          />
        </SiteBrandProvider>,
      );
    });

    const coverImg = container.querySelector('img[alt="Cover image"]');
    expect(coverImg).not.toBeNull();

    await act(async () => {
      coverImg?.dispatchEvent(new Event("error"));
    });

    const fallback = container.querySelector('[role="img"][aria-label="Broken Cover Video"]');
    expect(fallback).not.toBeNull();
    expect(container.querySelector('img[alt="Cover image"]')).toBeNull();
    const logoImg = fallback?.querySelector("img");
    expect(logoImg?.getAttribute("src")).toContain("custom-logo.png");
  });
});

