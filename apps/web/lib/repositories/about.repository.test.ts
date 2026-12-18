import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPayload } from "payload";
import { getAboutContent, mapAboutGlobal } from "@/lib/repositories/about.repository";
import { DEFAULT_ABOUT, DEFAULT_ABOUT_PICTURE } from "@/components/pages/about/about-content";
import { ContentUnavailableError } from "@/lib/errors";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@/payload.config", () => ({ default: {} }));

type AboutDoc = Parameters<typeof mapAboutGlobal>[0];

const saved = (over: Partial<AboutDoc> = {}): AboutDoc =>
  ({
    id: 1,
    updatedAt: "2026-12-18T00:00:00.000Z",
    hero: { eyebrow: " ", title: " New title ", quote: "", intro: "Intro", introBold: "" },
    why: { heading: "Why", paragraphs: [{ text: "One" }, { text: "  " }], highlight: "One" },
    approach: { heading: "Approach", intro: "", points: [{ title: "T", text: "X", linkWords: "", linkUrl: "" }] },
    picture: { show: true, image: null },
    mission: { heading: "Mission", text: "M" },
    vision: { heading: "Vision", text: "V" },
    closer: { heading: "Close", text: "", primaryLabel: "Book", primaryUrl: "/contact", secondaryLabel: "Explore", secondaryUrl: "" },
    seo: { metaTitle: "", metaDescription: "" },
    ...over,
  }) as AboutDoc;

describe("about repository", () => {
  beforeEach(() => vi.mocked(getPayload).mockReset());

  it("shows the approved wording until the About Us screen is first saved", () => {
    expect(mapAboutGlobal({ id: 1 } as AboutDoc)).toBe(DEFAULT_ABOUT);
  });

  it("shows what is saved, trimmed, and drops empty paragraphs and optional bits", () => {
    const result = mapAboutGlobal(saved());
    expect(result.hero.title).toBe("New title");
    expect(result.hero.eyebrow).toBe("");
    expect(result.hero.introBold).toBeNull();
    expect(result.why.paragraphs).toEqual(["One"]);
    expect(result.approach.points[0]?.linkUrl).toBeNull();
    expect(result.seo).toEqual(DEFAULT_ABOUT.seo);
  });

  it("hides the second button unless both its label and link are filled in", () => {
    expect(mapAboutGlobal(saved()).closer.secondaryButton).toBeNull();
    const both = saved({ closer: { ...saved().closer, secondaryUrl: "/explore" } });
    expect(mapAboutGlobal(both).closer.secondaryButton).toEqual({ label: "Explore", url: "/explore" });
  });

  it("uses the default picture, an uploaded one, or none when switched off", () => {
    expect(mapAboutGlobal(saved()).picture).toBe(DEFAULT_ABOUT_PICTURE);
    expect(mapAboutGlobal(saved({ picture: { show: false, image: null } })).picture).toBeNull();
    const image = { id: 2, url: "/media/kid.webp", width: 400, height: 800, altText: "A child" };
    const uploaded = mapAboutGlobal(saved({ picture: { show: true, image } as AboutDoc["picture"] }));
    expect(uploaded.picture).toEqual({ src: "/media/kid.webp", alt: "A child", width: 400, height: 800 });
  });

  it("throws ContentUnavailableError when the CMS cannot be read", async () => {
    vi.mocked(getPayload).mockResolvedValue({
      findGlobal: vi.fn().mockRejectedValue(new Error("db down")),
    } as never);
    await expect(getAboutContent()).rejects.toThrow(ContentUnavailableError);
  });
});
