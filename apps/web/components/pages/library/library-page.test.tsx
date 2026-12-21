import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { LibraryPage } from "@/components/pages/library/library-page";
import { SubjectPage } from "@/components/pages/library/subject-page";
import { matchSubjects } from "@/components/pages/library/library-browser";
import { matchEpisodes } from "@/components/pages/library/episode-grid";
import {
  ALL_CLASS_LEVELS,
  DEFAULT_LIBRARY,
  classRanges,
  splitEpisodeTitle,
  type LibraryEpisode,
  type LibrarySubject,
} from "@/components/pages/library/library-content";

vi.mock("@/components/video/video-dialog", () => ({ VideoDialog: () => null }));

const subject = (overrides: Partial<LibrarySubject>): LibrarySubject => ({
  slug: "sdg",
  name: "SDG Stories",
  description: "Stories about the goals.",
  icon: "globe",
  colour: "blue",
  classes: ALL_CLASS_LEVELS,
  picture: { url: "/api/media/file/ep8.webp", alt: "" },
  episodeCount: 9,
  searchText: "sdg stories bees water",
  ...overrides,
});

const maths = subject({ slug: "mathematics", name: "Mathematics", icon: "calculator", episodeCount: 0, picture: null, classes: ["P1", "P2"], searchText: "mathematics numbers" });

const episode = (overrides: Partial<LibraryEpisode>): LibraryEpisode => ({
  id: 1,
  slug: "ep-8",
  title: "Every drop counts!",
  description: "Ayo leaves the tap running.",
  number: "Episode 7",
  providerVideoId: "abc",
  sourceUrl: "https://youtu.be/abc",
  isShort: true,
  picture: null,
  ...overrides,
});

describe("Learning Library page", () => {
  it("shows one box per subject: a link for subjects with episodes, “Coming soon” for the rest", () => {
    const page = renderToStaticMarkup(<LibraryPage content={DEFAULT_LIBRARY} subjects={[subject({}), maths]} />);
    expect(page.match(/<h1/g)).toHaveLength(1);
    expect(page).toContain("Learning Library");
    expect(page).toContain('href="/categories/sdg"');
    expect(page).toContain("9 episodes");
    expect(page).toContain("Watch the episodes");
    expect(page).toContain("Primary 1 – 5");
    expect(page).toContain("JSS 1 – 3");
    // A subject without episodes is not a link and says so.
    expect(page).not.toContain('href="/categories/mathematics"');
    expect(page).toContain("Coming soon");
    expect(page).toContain("bg-tl-blue-tint text-tl-blue");
    // Filters: every subject, then every class.
    expect(page).toContain("All subjects");
    for (const label of ["Primary 1", "Primary 5", "JSS 1", "JSS 3"]) expect(page).toContain(`>${label}</button>`);
    expect(page).toContain('type="search"');
  });
});

describe("Subject page", () => {
  it("shows the way back, the subject and its episodes", () => {
    const page = renderToStaticMarkup(
      <SubjectPage subject={subject({})} episodes={[episode({}), episode({ id: 2, number: "", title: "World Bee Day Special" })]} content={DEFAULT_LIBRARY} />,
    );
    expect(page).toContain('href="/explore"');
    expect(page).toContain("SDG Stories");
    expect(page).toContain("Episode 7");
    expect(page).toContain("Every drop counts!");
    expect(page).toContain("World Bee Day Special");
    expect(page).toContain("2 episodes");
  });

  it("says the first episodes are on their way when a subject has none", () => {
    const page = renderToStaticMarkup(<SubjectPage subject={maths} episodes={[]} content={DEFAULT_LIBRARY} />);
    expect(page).toContain(DEFAULT_LIBRARY.subjectPage.emptyText);
  });
});

describe("filters and search", () => {
  const subjects = [subject({}), maths];

  it("filters subjects by subject, class and search words together", () => {
    expect(matchSubjects(subjects, { subject: "", level: null, query: "" })).toHaveLength(2);
    expect(matchSubjects(subjects, { subject: "mathematics", level: null, query: "" }).map((s) => s.slug)).toEqual(["mathematics"]);
    expect(matchSubjects(subjects, { subject: "", level: "JSS3", query: "" }).map((s) => s.slug)).toEqual(["sdg"]);
    expect(matchSubjects(subjects, { subject: "", level: null, query: "  BEES " }).map((s) => s.slug)).toEqual(["sdg"]);
    expect(matchSubjects(subjects, { subject: "mathematics", level: "JSS3", query: "" })).toEqual([]);
  });

  it("searches episodes by number, title and description", () => {
    const list = [episode({}), episode({ id: 2, number: "Episode 1", title: "Gutters", description: "Refuse" })];
    expect(matchEpisodes(list, "")).toHaveLength(2);
    expect(matchEpisodes(list, "tap").map((e) => e.id)).toEqual([1]);
    expect(matchEpisodes(list, "episode 1").map((e) => e.id)).toEqual([2]);
  });
});

describe("class tags and episode titles", () => {
  it("joins classes into short runs", () => {
    expect(classRanges(ALL_CLASS_LEVELS)).toEqual(["Primary 1 – 5", "JSS 1 – 3"]);
    expect(classRanges(["P1", "P2", "P4", "JSS2"])).toEqual(["Primary 1 – 2", "Primary 4", "JSS 2"]);
    expect(classRanges([])).toEqual([]);
  });

  it("splits “Episode 8: …” titles", () => {
    expect(splitEpisodeTitle("Episode 8: Understanding Waste")).toEqual({ number: "Episode 8", title: "Understanding Waste" });
    expect(splitEpisodeTitle("World Bee Day Special – Why Bees Matter")).toEqual({ number: "", title: "World Bee Day Special – Why Bees Matter" });
  });
});
