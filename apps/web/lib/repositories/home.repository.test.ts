import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPayload } from "payload";
import { getHomeContent, mapHomeGlobal } from "@/lib/repositories/home.repository";
import { DEFAULT_FEATURE_IMAGES, DEFAULT_HERO_IMAGE, DEFAULT_HOME } from "@/components/pages/home/home-content";
import { ContentUnavailableError } from "@/lib/errors";
import { DESIGN_STYLE } from "@/components/pages/site-wide/text-style";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@/payload.config", () => ({ default: {} }));

type HomeDoc = Parameters<typeof mapHomeGlobal>[0];

const saved = (over: Partial<HomeDoc> = {}): HomeDoc =>
  ({
    id: 1,
    updatedAt: "2026-12-18T00:00:00.000Z",
    hero: {
      headline: " New headline ",
      leafWord: "",
      style: { font: "sora", size: "xl", colour: "unknown" },
      primaryLabel: "Go",
      primaryUrl: "/explore",
      secondaryLabel: "Half",
      secondaryUrl: "",
      image: null,
      seriesCard: { show: true, status: "New", title: "Card", buttonLabel: "Watch", buttonUrl: "/explore" },
    },
    ticker: { show: true, words: [{ word: "One" }, { word: "  " }] },
    offer: {
      show: true,
      eyebrow: "",
      heading: "Offer",
      features: [
        { title: "A", text: "a", image: null },
        { title: "B", text: "b", image: { id: 9, url: "/media/b.webp", width: 300, height: 600, altText: "B pic" } },
        { title: "Extra", text: "x", image: null },
        { title: "Extra 2", text: "y", image: null },
      ],
    },
    faq: { show: false, heading: "FAQ", maxItems: 40, allFaqsLabel: "", allFaqsUrl: "", helpBefore: "", helpLabel: "", helpUrl: "", helpAfter: "" },
    closer: { show: true, showSteamBlocks: false, heading: "Bye", primaryLabel: "Start", primaryUrl: "/get-involved" },
    seo: { metaTitle: "", metaDescription: "" },
    ...over,
  }) as HomeDoc;

describe("home repository", () => {
  beforeEach(() => vi.mocked(getPayload).mockReset());

  it("shows the designed homepage until the Home screen is first saved", () => {
    expect(mapHomeGlobal({ id: 1 } as HomeDoc)).toBe(DEFAULT_HOME);
  });

  it("shows what is saved: trimmed text, style choices, hidden sections and buttons", () => {
    const result = mapHomeGlobal(saved());
    expect(result.hero.headline).toBe("New headline");
    expect(result.hero.leafWord).toBeNull();
    expect(result.hero.headlineStyle).toEqual({ ...DESIGN_STYLE, font: "sora", size: "xl" });
    expect(result.hero.secondaryButton).toBeNull();
    expect(result.hero.seriesCard?.button).toEqual({ label: "Watch", href: "/explore" });
    expect(result.ticker.words).toEqual(["One"]);
    expect(result.faq.show).toBe(false);
    expect(result.faq.maxItems).toBe(12);
    expect(result.faq.helpLink).toBeNull();
    expect(result.faq.allFaqsLink).toBeNull();
    expect(result.closer.showSteamBlocks).toBe(false);
    expect(result.closer.secondaryButton).toBeNull();
    expect(result.seo).toEqual(DEFAULT_HOME.seo);
  });

  it("keeps the designed pictures unless one is uploaded; extra features show a placeholder", () => {
    const { hero, offer } = mapHomeGlobal(saved());
    expect(hero.image).toBe(DEFAULT_HERO_IMAGE);
    expect(offer.features[0]?.image).toBe(DEFAULT_FEATURE_IMAGES[0]);
    expect(offer.features[1]?.image).toEqual({ src: "/media/b.webp", alt: "B pic", width: 300, height: 600 });
    expect(offer.features[2]?.image).toBe(DEFAULT_FEATURE_IMAGES[2]);
    expect(offer.features[3]?.image.src).toBeNull();
  });

  it("turns a same-site upload address into a path the image optimiser accepts", () => {
    vi.stubEnv("NEXT_PUBLIC_SERVER_URL", "https://www.terralearn.org");
    const doc = saved();
    const url = "https://www.terralearn.org/api/media/file/Mr.%20Adeyemi.png";
    const features = [{ title: "A", text: "a", image: { id: 7, url, width: 1024, height: 1536, altText: "Mr Adeyemi" } }];
    const out = mapHomeGlobal(saved({ offer: { ...doc.offer, features } as HomeDoc["offer"] }));
    expect(out.offer.features[0]?.image.src).toBe("/api/media/file/Mr.%20Adeyemi.png");
    vi.unstubAllEnvs();
  });

  it("hides the SDG Series card when switched off", () => {
    const doc = saved();
    const off = saved({ hero: { ...doc.hero, seriesCard: { ...doc.hero.seriesCard, show: false } } });
    expect(mapHomeGlobal(off).hero.seriesCard).toBeNull();
  });

  it("throws ContentUnavailableError when the CMS cannot be read", async () => {
    vi.mocked(getPayload).mockResolvedValue({ findGlobal: vi.fn().mockRejectedValue(new Error("db down")) } as never);
    await expect(getHomeContent()).rejects.toThrow(ContentUnavailableError);
  });
});
