import { describe, expect, it, vi } from "vitest";
import { seriesWords, toSdgGoal, toSdgQuestions, toSdgVideo, videoFromLink } from "@/lib/repositories/sdg.repository";
import { DEFAULT_SDG_WORDS } from "@/components/pages/sdg/sdg-content";
import type { Media, SdgGoal, Video } from "@/payload-types";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@/payload.config", () => ({ default: {} }));
vi.mock("@/lib/cms/revalidate", () => ({
  CACHE_TAGS: { collection: (s: string) => s },
  withCache: (fn: () => unknown) => fn(),
}));

const goalDoc = (doc: Partial<SdgGoal>): SdgGoal => ({
  id: 1, subject: 1, number: 6, name: "Clean Water and Sanitation", slug: "clean-water-and-sanitation", updatedAt: "", createdAt: "", ...doc,
});

const episode = (doc: Partial<Video>): Video => ({
  id: 9, title: "Episode 6: The Hidden Danger", slug: "ep-6", providerVideoId: "abcdefghijk", _status: "published", sortOrder: 0,
  updatedAt: "", createdAt: "", ...doc,
} as Video);

describe("videoFromLink", () => {
  it("plays YouTube, Vimeo and video files, and nothing else", () => {
    expect(videoFromLink("https://youtu.be/abcdefghijk")).toEqual({ kind: "youtube", src: "abcdefghijk" });
    expect(videoFromLink("https://vimeo.com/123456")).toEqual({ kind: "embed", src: "https://player.vimeo.com/video/123456" });
    expect(videoFromLink("https://cdn.example.org/a/clip.mp4")).toEqual({ kind: "file", src: "https://cdn.example.org/a/clip.mp4" });
    expect(videoFromLink("https://example.org/page")).toBeNull();
    expect(videoFromLink("javascript:alert(1)")).toBeNull();
  });
});

describe("toSdgVideo", () => {
  it("uses a published episode and its title", () => {
    const video = toSdgVideo({ source: "episode", episode: episode({}) }, "k");
    expect(video).toMatchObject({ kind: "youtube", src: "abcdefghijk", title: "Episode 6: The Hidden Danger" });
    expect(video?.picture?.url).toContain("i.ytimg.com");
  });

  it("skips draft episodes, empty links and files that aren't videos", () => {
    expect(toSdgVideo({ source: "episode", episode: episode({ _status: "draft" }) }, "k")).toBeNull();
    expect(toSdgVideo({ source: "url", url: "" }, "k")).toBeNull();
    const pdf = { id: 2, url: "/api/media/file/a.pdf", mimeType: "application/pdf", updatedAt: "", createdAt: "" } as Media;
    expect(toSdgVideo({ source: "upload", file: pdf }, "k")).toBeNull();
  });
});

describe("toSdgQuestions", () => {
  it("keeps questions with two or more options and at least one ticked right", () => {
    const questions = toSdgQuestions([
      { question: "Safe water?", answers: [{ text: "Boiled", correct: true }, { text: "Pond" }], why: "Boiling kills germs." },
      { question: "Tick all that apply", answers: [{ text: "A", correct: true }, { text: "B" }, { text: "C", correct: true }] },
      { question: "Not ticked yet", answers: [{ text: "A" }, { text: "B" }] },
      { question: "One option", answers: [{ text: "A", correct: true }] },
    ]);
    expect(questions).toEqual([
      { key: "0", question: "Safe water?", answers: ["Boiled", "Pond"], correct: [0], why: "Boiling kills germs." },
      { key: "1", question: "Tick all that apply", answers: ["A", "B", "C"], correct: [0, 2], why: "" },
    ]);
  });
});

describe("toSdgGoal", () => {
  it("is Coming soon until it has a video, an activity or a quiz question", () => {
    expect(toSdgGoal(goalDoc({ questions: [{ question: "Q?", answers: [{ text: "A", correct: true }, { text: "B" }] }] }))?.live).toBe(true);
    expect(toSdgGoal(goalDoc({}))?.live).toBe(false);
    expect(toSdgGoal(goalDoc({ moreLinks: [{ title: "UN", url: "https://un.org" }] }))?.live).toBe(false);
    expect(toSdgGoal(goalDoc({ activities: [{ title: "Water hunt", url: "https://example.org/game" }] }))?.live).toBe(true);
    expect(toSdgGoal(goalDoc({ videos: [{ source: "episode", episode: episode({}) }] }))?.live).toBe(true);
  });

  it("takes the UN colour and icon from the goal number", () => {
    expect(toSdgGoal(goalDoc({}))).toMatchObject({ colour: "#26bde2", icon: "drop", darkText: true });
    expect(toSdgGoal(goalDoc({ number: 99 }))).toBeNull();
  });

  it("uses the picked colour and icon for other subjects", () => {
    const topic = toSdgGoal(goalDoc({ number: 3, name: "Fractions", slug: "fractions", colour: "yellow", icon: "calculator" }), false);
    expect(topic).toMatchObject({ number: 3, name: "Fractions", colour: "#fcc30b", darkText: true, icon: "calculator" });
  });
});

describe("seriesWords", () => {
  it("falls back to the designed words for empty boxes", () => {
    expect(seriesWords({ useSdgColours: true })).toEqual(DEFAULT_SDG_WORDS);
    expect(seriesWords(undefined).goalsHeading).toBe("Explore the topics");
    expect(seriesWords({ goalsHeading: " The goals " }).goalsHeading).toBe("The goals");
  });
});
