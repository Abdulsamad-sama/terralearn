// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import type { PreviewSectionDataMap } from "@/lib/cms/preview-section-keys";
import { resolveColourScheme } from "@/lib/design/colour-scheme";
import type { Announcement, Faq, Logo, Page, Testimonial, Video } from "@/payload-types";

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

const mockUseLivePreview = vi.fn();

vi.mock("@payloadcms/live-preview-react", () => ({
  useLivePreview: (args: unknown) => mockUseLivePreview(args),
}));

vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => (
    <img src={String(props.src ?? "")} alt={String(props.alt ?? "")} className={String(props.className ?? "")} />
  ),
}));

vi.mock("@/components/waitlist-form", () => ({ WaitlistForm: () => null }));
vi.mock("@/components/inquiry-form", () => ({ InquiryForm: () => null }));
vi.mock("@/components/newsletter-form", () => ({ NewsletterForm: () => null }));
vi.mock("@/components/admin/video-player", () => ({ VideoPlayer: () => <div data-testid="video-player" /> }));

import { LivePagePreview } from "@/components/blocks/live-page-preview";

const sampleVideo: Video = {
  id: 101,
  title: "Forest Guardians Episode 1",
  slug: "forest-guardians-1",
  youtubeUrl: "https://youtu.be/abcdefghijk",
  providerVideoId: "abcdefghijk",
  sourceUrl: "https://www.youtube.com/watch?v=abcdefghijk",
  thumbnailStatus: "available",
  isShort: false,
  sortOrder: 0,
  _status: "published",
  updatedAt: "2026-01-01T00:00:00.000Z",
  createdAt: "2026-01-01T00:00:00.000Z",
};

const sampleAnnouncement: Announcement = {
  id: 201,
  title: "Earth Week Live Event",
  slug: "earth-week",
  description: "Join us this Friday",
  _status: "published",
  updatedAt: "2026-01-01T00:00:00.000Z",
  createdAt: "2026-01-01T00:00:00.000Z",
};

const sampleFaq: Faq = {
  id: 301,
  question: "Who is TerraLearn for?",
  placement: ["general"],
  answer: { root: { type: "root", children: [], direction: null, format: "", indent: 0, version: 1 } },
  sortOrder: 0,
  _status: "published",
  updatedAt: "2026-01-01T00:00:00.000Z",
  createdAt: "2026-01-01T00:00:00.000Z",
};

const sampleTestimonial: Testimonial = {
  id: 401,
  quote: "My students love the stories!",
  name: "Amina Bello",
  roleOrganization: "Lagos Primary",
  consentConfirmed: true,
  sortOrder: 0,
  _status: "published",
  updatedAt: "2026-01-01T00:00:00.000Z",
  createdAt: "2026-01-01T00:00:00.000Z",
};

const sampleLogo: Logo = {
  id: 501,
  name: "Green Partner",
  logo: {
    id: 601,
    url: "/api/media/file/partner.png",
    altText: "Green Partner Logo",
    updatedAt: "2026-01-01T00:00:00.000Z",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  sortOrder: 0,
  _status: "published",
  updatedAt: "2026-01-01T00:00:00.000Z",
  createdAt: "2026-01-01T00:00:00.000Z",
};

describe("LivePagePreview", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    mockUseLivePreview.mockReset();
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it("renders actual content for all dynamic and static blocks together", async () => {
    const sections = [
      {
        id: "s1",
        blockType: "hero",
        heading: "Welcome to TerraLearn",
        subheading: "Environmental stories for young minds",
        primaryLink: { label: "Explore", url: "/explore" },
        secondaryLink: { label: "About", url: "/about" },
        background: { type: "theme", themeColor: "primary", textTone: "light" },
      },
      {
        id: "s2",
        blockType: "videoRow",
        title: "Nature Stories",
        source: "category",
        category: 12,
        maxItems: 4,
      },
      {
        id: "s3",
        blockType: "announcements",
        maxItems: 3,
      },
      {
        id: "s4",
        blockType: "faq",
        selection: "placement",
        placement: ["general"],
        maxItems: 8,
      },
      {
        id: "s5",
        blockType: "testimonials",
        title: "What teachers say",
        selection: "all",
        maxItems: 3,
      },
      {
        id: "s6",
        blockType: "logoStrip",
        title: "Our Sponsors",
        showAll: true,
      },
    ] as unknown as NonNullable<Page["sections"]>;

    const initialSectionData: PreviewSectionDataMap = {
      videosByKey: { "category:12:4": [sampleVideo] },
      announcementsByKey: { "announcements:3": [sampleAnnouncement] },
      programsByKey: {},
      faqByKey: { "placement:general:8": [sampleFaq] },
      testimonialsByKey: { "all:3": [sampleTestimonial] },
      logosByKey: { "logos::true": [sampleLogo] },
      mediaById: {},
      videoById: {},
    };

    const scheme = resolveColourScheme({ primary: { name: "Primary", hex: "#234b38" } });

    mockUseLivePreview.mockReturnValue({
      data: { id: 1, title: "Home", sections },
    });

    await act(async () => {
      root.render(
        <LivePagePreview
          initialData={{ id: 1, title: "Home", sections }}
          initialSectionData={initialSectionData}
          colourScheme={scheme}
          serverURL="http://localhost:3000"
        />,
      );
    });

    expect(container.textContent).toContain("Welcome to TerraLearn");
    expect(container.textContent).toContain("Forest Guardians Episode 1");
    expect(container.textContent).toContain("Earth Week Live Event");
    expect(container.textContent).toContain("Who is TerraLearn for?");
    expect(container.textContent).toContain("My students love the stories!");
    expect(container.querySelector('img[alt="Green Partner Logo"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="preview-empty-state"]')).toBeNull();

    // Theme colour background applied to Hero
    const heroSection = container.querySelector("section") as HTMLElement;
    expect(heroSection.style.backgroundColor).toBe("#234b38");
  });

  it("shows a distinguishable empty state when a dynamic section has no matching records", async () => {
    const sections = [
      {
        id: "s-empty",
        blockType: "videoRow",
        title: "Empty Category Row",
        source: "category",
        category: 99,
        maxItems: 4,
      },
      {
        id: "s-after",
        blockType: "ctaBanner",
        heading: "Keep Exploring",
        text: "Next section still renders cleanly.",
        link: { label: "Go", url: "/explore" },
      },
    ] as unknown as NonNullable<Page["sections"]>;

    const initialSectionData: PreviewSectionDataMap = {
      videosByKey: { "category:99:4": [] },
      announcementsByKey: {},
      programsByKey: {},
      faqByKey: {},
      testimonialsByKey: {},
      logosByKey: {},
      mediaById: {},
      videoById: {},
    };

    mockUseLivePreview.mockReturnValue({
      data: { id: 1, title: "Test", sections },
    });

    await act(async () => {
      root.render(
        <LivePagePreview
          initialData={{ id: 1, title: "Test", sections }}
          initialSectionData={initialSectionData}
          serverURL="http://localhost:3000"
        />,
      );
    });

    const emptyBanner = container.querySelector('[data-testid="preview-empty-state"]');
    expect(emptyBanner).not.toBeNull();
    expect(emptyBanner?.textContent).toContain("No published videos match the selected category yet.");
    expect(container.textContent).toContain("Keep Exploring");
  });
});

