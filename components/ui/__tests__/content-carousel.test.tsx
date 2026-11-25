// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { ContentCarousel } from "../content-carousel";

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

// Mock embla-carousel-react
vi.mock("embla-carousel-react", () => {
  const scrollPrev = vi.fn();
  const scrollNext = vi.fn();
  const scrollTo = vi.fn();
  const canScrollPrev = vi.fn(() => false);
  const canScrollNext = vi.fn(() => true);
  const selectedScrollSnap = vi.fn(() => 0);
  const scrollSnapList = vi.fn(() => [0, 1, 2]);
  const on = vi.fn();
  const off = vi.fn();

  const mockApi = {
    scrollPrev,
    scrollNext,
    scrollTo,
    canScrollPrev,
    canScrollNext,
    selectedScrollSnap,
    scrollSnapList,
    on,
    off,
  };

  const useEmblaCarousel = () => {
    const ref = { current: null };
    return [ref, mockApi];
  };

  return {
    default: useEmblaCarousel,
  };
});

describe("ContentCarousel", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);

    // Mock matchMedia
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it("renders null when children array is empty", async () => {
    await act(async () => {
      root.render(<ContentCarousel>{[]}</ContentCarousel>);
    });
    expect(container.firstChild).toBeNull();
  });

  it("renders items inside carousel", async () => {
    await act(async () => {
      root.render(
        <ContentCarousel>
          <div key="1">Slide 1</div>
          <div key="2">Slide 2</div>
          <div key="3">Slide 3</div>
        </ContentCarousel>,
      );
    });

    expect(container.textContent).toContain("Slide 1");
    expect(container.textContent).toContain("Slide 2");
    expect(container.textContent).toContain("Slide 3");
  });

  it("renders pagination dots when showDots is true", async () => {
    await act(async () => {
      root.render(
        <ContentCarousel showDots={true}>
          <div key="1">Slide 1</div>
          <div key="2">Slide 2</div>
          <div key="3">Slide 3</div>
        </ContentCarousel>,
      );
    });

    const tablist = container.querySelector('[role="tablist"]');
    expect(tablist).not.toBeNull();
    const tabs = container.querySelectorAll('[role="tab"]');
    expect(tabs.length).toBe(3);
  });

  it("handles reduced motion preference properly", async () => {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    await act(async () => {
      root.render(
        <ContentCarousel autoplay={true}>
          <div key="1">Slide 1</div>
          <div key="2">Slide 2</div>
        </ContentCarousel>,
      );
    });

    expect(container.textContent).toContain("Slide 1");
  });
});

