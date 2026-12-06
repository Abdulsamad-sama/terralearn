import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@/payload.config", () => ({ default: {} }));
vi.mock("@/components/waitlist-form", () => ({ WaitlistForm: () => null }));
vi.mock("@/components/inquiry-form", () => ({ InquiryForm: () => null }));
vi.mock("@/components/newsletter-form", () => ({ NewsletterForm: () => null }));
vi.mock("@/components/admin/video-player", () => ({ VideoPlayer: () => null }));
vi.mock("next/image", () => ({
  default: (props: Record<string, unknown>) => <img {...props} alt={String(props.alt ?? "")} />,
}));

vi.mock("payload", async () => {
  const actual = await vi.importActual<typeof import("payload")>("payload");
  return {
    ...actual,
    getPayload: vi.fn(async () => ({
      find: vi.fn(async ({ collection }: { collection: string }) => {
        if (collection === "videos") {
          return {
            docs: [
              { id: 1, title: "Video 1", slug: "video-1", _status: "published", providerVideoId: "abc", isShort: false },
            ],
          };
        }
        if (collection === "announcements" || collection === "events") {
          return {
            docs: [{ id: 1, title: "Announcement 1", _status: "published" }],
          };
        }
        if (collection === "faq") {
          return {
            docs: [{ id: 1, question: "Q?", answer: { root: { children: [] } }, _status: "published" }],
          };
        }
        if (collection === "testimonials") {
          return {
            docs: [{ id: 1, quote: "Great!", name: "Ada", _status: "published", consentConfirmed: true }],
          };
        }
        if (collection === "logos") {
          return {
            docs: [{ id: 1, name: "Partner", _status: "published", logo: { id: 1, url: "/logo.png", altText: "Partner" } }],
          };
        }
        return { docs: [] };
      }),
    })),
  };
});

import { PageSectionRenderer } from "@/components/blocks/page-section-renderer";

const CONTAINER_BASE = "w-[min(1160px,calc(100%-36px))] mx-auto";

// Exact section & container class strings from the original implementation before layout controls:
const ORIGINAL_CLASSES = {
  hero: {
    section: "bg-soft py-16 md:py-24",
    container: `${CONTAINER_BASE} grid items-center gap-10 lg:grid-cols-2`,
  },
  richText: {
    section: "py-12 md:py-16",
    container: `${CONTAINER_BASE} max-w-3xl`,
  },
  textMedia: {
    section: "py-12 md:py-16",
    container: `${CONTAINER_BASE} grid items-center gap-8 lg:grid-cols-2`,
  },
  featuredVideo: {
    section: "py-12 md:py-16",
    container: `${CONTAINER_BASE} space-y-5`,
  },
  videoRow: {
    section: "py-12 md:py-16",
    container: `${CONTAINER_BASE} space-y-6`,
  },
  announcements: {
    section: "py-12 md:py-16",
    container: `${CONTAINER_BASE} space-y-6`,
  },
  programs: {
    section: "py-12 md:py-16",
    container: `${CONTAINER_BASE} space-y-6`,
  },
  faq: {
    section: "py-12 md:py-16",
    container: `${CONTAINER_BASE} max-w-3xl space-y-5`,
  },
  testimonials: {
    section: "bg-soft py-12 md:py-16",
    container: `${CONTAINER_BASE} space-y-6`,
  },
  logoStrip: {
    section: "py-10",
    container: `${CONTAINER_BASE} space-y-5`,
  },
  schoolsPartners: {
    section: "py-12 md:py-16",
    container: CONTAINER_BASE,
  },
  newsletterCta: {
    section: "py-12 md:py-16",
    container: CONTAINER_BASE,
  },
  contactForm: {
    section: "py-12 md:py-16",
    container: `${CONTAINER_BASE} max-w-3xl`,
  },
  comingSoon: {
    section: "bg-ink text-paper py-12 md:py-16",
    container: `${CONTAINER_BASE} space-y-5`,
  },
  ctaBanner: {
    section: "py-12 md:py-16",
    container: CONTAINER_BASE,
  },
} as const;

function extractSectionAndContainerClasses(html: string): { sectionClass: string; containerClass: string } {
  const sectionMatch = html.match(/<section class="([^"]*)"/);
  const containerMatch = html.match(/<section class="[^"]*"><div class="([^"]*)"/);
  return {
    sectionClass: sectionMatch?.[1] ?? "",
    containerClass: containerMatch?.[1] ?? "",
  };
}

describe("SectionShell guard test (empty layout preserves exact original classes)", () => {
  it("preserves exact section and container classes for all 15 block types when layout is unset", async () => {
    const sampleRichText = { root: { type: "root", children: [], direction: null, format: "" as const, indent: 0, version: 1 } };

    const blocks = [
      {
        blockType: "hero" as const,
        heading: "Hero",
        subheading: "Sub",
        primaryLink: { label: "Explore", url: "/explore" },
        secondaryLink: { label: "About", url: "/about" },
      },
      { blockType: "richText" as const, content: sampleRichText },
      { blockType: "textMedia" as const, heading: "TM", content: sampleRichText, imageSide: "right" as const },
      {
        blockType: "featuredVideo" as const,
        video: {
          id: 1,
          title: "Feat",
          slug: "feat",
          youtubeUrl: "https://youtube.com/watch?v=abc",
          sourceUrl: "https://youtube.com/watch?v=abc",
          providerVideoId: "abc",
          thumbnailStatus: "available" as const,
          sortOrder: 1,
          _status: "published" as const,
          createdAt: "",
          updatedAt: "",
        },
      },
      {
        blockType: "videoRow" as const,
        title: "Videos",
        source: "selected" as const,
        maxItems: 4,
        videos: [
          {
            id: 1,
            title: "V1",
            slug: "v1",
            youtubeUrl: "https://youtube.com/watch?v=abc",
            sourceUrl: "https://youtube.com/watch?v=abc",
            providerVideoId: "abc",
            thumbnailStatus: "available" as const,
            sortOrder: 1,
            _status: "published" as const,
            createdAt: "",
            updatedAt: "",
          },
        ],
      },
      { blockType: "announcements" as const, maxItems: 3 },
      { blockType: "programs" as const, programType: "events" as const, selection: "upcoming" as const, maxItems: 3 },
      { blockType: "faq" as const, selection: "placement" as const, placement: ["general" as const], maxItems: 5 },
      { blockType: "testimonials" as const, selection: "all" as const, maxItems: 3 },
      { blockType: "logoStrip" as const, showAll: true },
      {
        blockType: "schoolsPartners" as const,
        heading: "Partners",
        description: "Desc",
        benefits: [{ title: "B1", text: "T1" }],
        link: { label: "Partner", url: "/partners" },
      },
      { blockType: "newsletterCta" as const, heading: "News", description: "Desc", buttonLabel: "Go" },
      {
        blockType: "contactForm" as const,
        heading: "Contact",
        description: "Desc",
        buttonLabel: "Send",
        successMessage: "Sent",
      },
      { blockType: "comingSoon" as const, heading: "Soon", description: "Desc" },
      { blockType: "ctaBanner" as const, heading: "CTA", text: "Go", link: { label: "Go", url: "/explore" } },
    ];

    for (const block of blocks) {
      const element = await PageSectionRenderer({ sections: [block] });
      const html = renderToStaticMarkup(element);
      const { sectionClass, containerClass } = extractSectionAndContainerClasses(html);
      const expected = ORIGINAL_CLASSES[block.blockType];

      expect(sectionClass, `section class mismatch for ${block.blockType}`).toBe(expected.section);
      expect(containerClass, `container class mismatch for ${block.blockType}`).toBe(expected.container);
    }
  });
});
