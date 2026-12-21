import { describe, expect, it, vi } from "vitest";
import { getPayload } from "payload";
import {
  getLibraryContent,
  getLibrarySubjects,
  mapLibraryGlobal,
  publishedEpisodes,
  toLibraryEpisode,
  toLibrarySubject,
} from "@/lib/repositories/library.repository";
import { DEFAULT_LIBRARY } from "@/components/pages/library/library-content";
import { editorValueFromText, plainText } from "@/components/pages/site-wide/styled-text-data";
import { ContentUnavailableError } from "@/lib/errors";
import type { Category, LibraryPage, Media, Video } from "@/payload-types";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@/payload.config", () => ({ default: {} }));
vi.mock("@/lib/cms/revalidate", () => ({
  CACHE_TAGS: { global: (s: string) => s, collection: (s: string) => s, doc: (a: string, b: string) => `${a}:${b}` },
  withCache: (fn: () => unknown) => fn(),
}));

const media = (url: string): Media => ({ id: 5, url, altText: "", updatedAt: "", createdAt: "" });

const video = (overrides: Partial<Video>): Video => ({
  id: 1,
  title: "Episode 8: Understanding Waste",
  youtubeUrl: "https://youtu.be/abc",
  thumbnailStatus: "available",
  slug: "episode-8",
  providerVideoId: "abc",
  sourceUrl: "https://youtu.be/abc",
  sortOrder: 0,
  _status: "published",
  updatedAt: "2026-12-01T00:00:00.000Z",
  createdAt: "2026-12-01T00:00:00.000Z",
  ...overrides,
});

const category = (overrides: Partial<Category>): Category => ({
  id: 1,
  name: " SDG Stories ",
  slug: "sdg",
  sortOrder: 0,
  updatedAt: "",
  createdAt: "",
  ...overrides,
});

describe("mapLibraryGlobal", () => {
  it("shows the approved wording until the screen is first saved", () => {
    expect(mapLibraryGlobal({ id: 1 } as LibraryPage)).toBe(DEFAULT_LIBRARY);
  });

  it("uses saved words and fills emptied boxes with the designed ones", () => {
    const content = mapLibraryGlobal({
      id: 1,
      updatedAt: "2026-12-21T00:00:00.000Z",
      hero: { title: editorValueFromText(""), intro: editorValueFromText("Watch and learn."), searchPlaceholder: " " },
      filters: { heading: "Narrow it down", classLabel: "" },
      results: { comingSoon: "On the way" },
      subjectPage: {},
      seo: { metaTitle: "Library" },
    } as LibraryPage);
    expect(plainText(content.hero.title)).toBe("Learning Library");
    expect(plainText(content.hero.intro)).toBe("Watch and learn.");
    expect(content.hero.searchPlaceholder).toBe(DEFAULT_LIBRARY.hero.searchPlaceholder);
    expect(content.filters.heading).toBe("Narrow it down");
    expect(content.filters.classLabel).toBe("Class");
    expect(content.results.comingSoon).toBe("On the way");
    expect(content.subjectPage).toEqual(DEFAULT_LIBRARY.subjectPage);
    expect(content.seo.metaTitle).toBe("Library");
  });
});

describe("subjects and episodes", () => {
  it("keeps published episodes in their set order, newest first when tied", () => {
    const list = publishedEpisodes([
      video({ id: 1, createdAt: "2026-01-01T00:00:00.000Z" }),
      video({ id: 2, createdAt: "2026-02-01T00:00:00.000Z" }),
      video({ id: 3, sortOrder: -1 }),
      video({ id: 4, _status: "draft" }),
      9,
    ]);
    expect(list.map((v) => v.id)).toEqual([3, 2, 1]);
  });

  it("turns a category into a subject, adding its episodes' classes and picture", () => {
    const episodes = [video({ classes: ["JSS3"], cover: media("/api/media/file/ep8.webp"), description: "Bins overflow." })];
    const subject = toLibrarySubject(category({ classes: ["P1", "P2"], icon: "calculator", colour: "teal" }), episodes);
    expect(subject.name).toBe("SDG Stories");
    expect(subject.classes).toEqual(["P1", "P2", "JSS3"]);
    expect(subject.icon).toBe("calculator");
    expect(subject.colour).toBe("teal");
    expect(subject.picture?.url).toBe("/api/media/file/ep8.webp");
    expect(subject.episodeCount).toBe(1);
    expect(subject.searchText).toContain("bins overflow");
  });

  it("falls back to a globe in blue and no picture for a subject without episodes", () => {
    const subject = toLibrarySubject(category({ icon: null, colour: null }), []);
    expect(subject).toMatchObject({ icon: "globe", colour: "blue", picture: null, episodeCount: 0, classes: [] });
  });

  it("splits the episode number from the title", () => {
    expect(toLibraryEpisode(video({}))).toMatchObject({ number: "Episode 8", title: "Understanding Waste", isShort: false });
  });
});

describe("loading from the CMS", () => {
  it("throws ContentUnavailableError when the CMS cannot be read", async () => {
    vi.mocked(getPayload).mockRejectedValue(new Error("down"));
    await expect(getLibraryContent()).rejects.toBeInstanceOf(ContentUnavailableError);
    await expect(getLibrarySubjects()).rejects.toBeInstanceOf(ContentUnavailableError);
  });

  it("matches each subject with its own published episodes", async () => {
    const find = vi.fn().mockImplementation(({ collection }: { collection: string }) =>
      Promise.resolve({
        docs:
          collection === "categories"
            ? [category({ id: 1 }), category({ id: 2, slug: "maths", name: "Mathematics" })]
            : [video({ id: 7, categories: [category({ id: 1 })] }), video({ id: 8, categories: [1] })],
      }),
    );
    vi.mocked(getPayload).mockResolvedValue({ find } as never);
    const subjects = await getLibrarySubjects();
    expect(subjects.map((s) => [s.slug, s.episodeCount])).toEqual([
      ["sdg", 2],
      ["maths", 0],
    ]);
  });
});
