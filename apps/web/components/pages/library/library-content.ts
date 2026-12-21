import { styledFromText, type StyledText } from "@/components/pages/site-wide/styled-text-data";
import { DESIGN_STYLE, type TextStyle } from "@/components/pages/site-wide/text-style";

/**
 * Learning Library (/explore) and its subject pages (/categories/<subject>)
 * — the shape of their content and the approved wording they start with
 * (design of Dec 2026). The words are edited in /admin → Learning Library
 * page; the subjects are the Categories in /admin, and their episodes are
 * the Videos.
 */

/** The classes a subject or video can be for, in school order (the same list as sign-up). */
export const CLASS_LEVELS = {
  P1: "Primary 1",
  P2: "Primary 2",
  P3: "Primary 3",
  P4: "Primary 4",
  P5: "Primary 5",
  JSS1: "JSS 1",
  JSS2: "JSS 2",
  JSS3: "JSS 3",
} as const;
export type ClassLevel = keyof typeof CLASS_LEVELS;
export const ALL_CLASS_LEVELS = Object.keys(CLASS_LEVELS) as ClassLevel[];

export function isClassLevel(value: unknown): value is ClassLevel {
  return typeof value === "string" && Object.hasOwn(CLASS_LEVELS, value);
}

/** Icons a subject can show while it has no picture. */
export const SUBJECT_ICONS = {
  globe: "Globe",
  calculator: "Calculator",
  flask: "Science flask",
  book: "Open book",
  people: "People",
  landmark: "Government building",
  laptop: "Laptop",
  palette: "Paint palette",
  compass: "Compass",
  leaf: "Leaf",
  heart: "Heart",
  coins: "Coins",
} as const;
export type SubjectIcon = keyof typeof SUBJECT_ICONS;

/** Colours for a subject's icon and the tint behind it. */
export const SUBJECT_COLOURS = {
  blue: "Blue",
  green: "Green",
  orange: "Orange",
  rust: "Rust",
  navy: "Navy",
  teal: "Teal",
  pink: "Pink",
  clay: "Clay",
} as const;
export type SubjectColour = keyof typeof SUBJECT_COLOURS;

export type LibraryPicture = { url: string; alt: string };

/** A subject as the library shows it. */
export type LibrarySubject = {
  slug: string;
  name: string;
  description: string;
  icon: SubjectIcon;
  colour: SubjectColour;
  classes: ClassLevel[];
  picture: LibraryPicture | null;
  episodeCount: number;
  /** Words from the subject and its episodes, for the search box. */
  searchText: string;
};

/** One episode on a subject page. */
export type LibraryEpisode = {
  id: number;
  slug: string;
  title: string;
  description: string;
  /** "Episode 8" when the title starts that way, otherwise empty. */
  number: string;
  providerVideoId: string | null;
  sourceUrl: string | null;
  isShort: boolean;
  picture: LibraryPicture | null;
};

export type LibraryContent = {
  hero: { title: StyledText; titleStyle: TextStyle; intro: StyledText; searchPlaceholder: string };
  filters: {
    heading: string;
    subjectLabel: string;
    allSubjectsLabel: string;
    classLabel: string;
    clearLabel: string;
    soonTag: string;
  };
  results: { allHeading: string; noMatch: string; comingSoon: string; watchLink: string; episodesWord: string };
  subjectPage: { backLabel: string; searchPlaceholder: string; episodesHeading: string; noMatch: string; emptyText: string };
  seo: { metaTitle: string; metaDescription: string };
};

export const DEFAULT_LIBRARY: LibraryContent = {
  hero: {
    title: styledFromText("Learning Library"),
    titleStyle: DESIGN_STYLE,
    intro: styledFromText("Short animated stories that make big ideas easy to understand. Pick a subject, or search for a topic."),
    searchPlaceholder: "Search for a subject or topic, e.g. water, bees",
  },
  filters: {
    heading: "Filters",
    subjectLabel: "Subject",
    allSubjectsLabel: "All subjects",
    classLabel: "Class",
    clearLabel: "Clear filters",
    soonTag: "Soon",
  },
  results: {
    allHeading: "All subjects",
    noMatch: "Nothing matches yet. Try another word, or clear the filters.",
    comingSoon: "Coming soon",
    watchLink: "Watch the episodes",
    episodesWord: "episodes",
  },
  subjectPage: {
    backLabel: "Learning Library",
    searchPlaceholder: "Search the episodes",
    episodesHeading: "Episodes",
    noMatch: "No episode matches that word yet.",
    emptyText: "The first episodes are on their way. Check back soon.",
  },
  seo: {
    metaTitle: "Learning Library",
    metaDescription: "Short animated stories for Primary 1 to JSS 3: SDG Stories now, with more subjects coming soon.",
  },
};

/**
 * Class tags in short runs: Primary 1–5 and JSS 1–3 become
 * ["Primary 1 – 5", "JSS 1 – 3"]; a gap starts a new tag.
 */
export function classRanges(levels: readonly ClassLevel[]): string[] {
  const chosen = new Set(levels);
  const groups: { prefix: string; levels: ClassLevel[] }[] = [
    { prefix: "Primary", levels: ["P1", "P2", "P3", "P4", "P5"] },
    { prefix: "JSS", levels: ["JSS1", "JSS2", "JSS3"] },
  ];
  const tags: string[] = [];
  for (const group of groups) {
    let run: number[] = [];
    const flush = () => {
      const first = run[0];
      const last = run[run.length - 1];
      if (first !== undefined && last !== undefined) {
        tags.push(first === last ? `${group.prefix} ${first}` : `${group.prefix} ${first} – ${last}`);
      }
      run = [];
    };
    group.levels.forEach((level, index) => {
      if (chosen.has(level)) run.push(index + 1);
      else flush();
    });
    flush();
  }
  return tags;
}

/** "Episode 8: Every drop counts!" → { number: "Episode 8", title: "Every drop counts!" }. */
export function splitEpisodeTitle(title: string): { number: string; title: string } {
  const match = /^(Episode\s+\d+)\s*[:\-–]\s*(.+)$/i.exec(title.trim());
  return match?.[1] && match[2] ? { number: match[1], title: match[2] } : { number: "", title: title.trim() };
}
