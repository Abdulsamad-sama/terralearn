import type { LibraryPicture } from "@/components/pages/library/library-content";

/**
 * The SDG Series pages: a series page (/categories/<series>) with the full
 * series to watch and the 17 goals, and a page per goal
 * (/categories/<series>/<goal>) with fold-out sections. A section with
 * nothing in it is left out. The words are edited on the series' Category
 * in /admin; the goals in /admin → SDG goals.
 */

/** A video to watch: a YouTube video, an uploaded file, or another page to embed (Vimeo). */
export type SdgVideo = {
  key: string;
  title: string;
  kind: "youtube" | "file" | "embed";
  /** The YouTube id, the file's address, or the embed address. */
  src: string;
  picture: LibraryPicture | null;
};

export type SdgLink = { key: string; title: string; description: string; url: string };

export type SdgQuizQuestion = { key: string; question: string; answers: string[]; correct: number; why: string };
export type SdgQuiz = { key: string; title: string; questions: SdgQuizQuestion[] };

export type SdgGoal = {
  number: number;
  slug: string;
  name: string;
  colour: string;
  darkText: boolean;
  icon: string;
  description: string;
  videos: SdgVideo[];
  activities: SdgLink[];
  quizzes: SdgQuiz[];
  more: { html: string; video: SdgVideo | null; links: SdgLink[] };
  related: SdgLink[];
  /** True once the goal has a video, an activity or a quiz; until then it shows “Coming soon”. */
  live: boolean;
};

export type SdgSeriesWords = {
  eyebrow: string;
  fullSeriesButton: string;
  fullSeriesTitle: string;
  fullSeriesNote: string;
  goalsEyebrow: string;
  goalsHeading: string;
  goalsIntro: string;
  comingSoon: string;
  sections: { watch: string; activities: string; quizzes: string; more: string; related: string };
  signUp: { nudge: string; title: string; text: string; button: string; logIn: string };
};

export type SdgSeries = {
  slug: string;
  name: string;
  description: string;
  words: SdgSeriesWords;
  fullSeries: SdgVideo[];
  fullSeriesPicture: LibraryPicture | null;
  goals: SdgGoal[];
};

export const DEFAULT_SDG_WORDS: SdgSeriesWords = {
  eyebrow: "A TerraLearn series",
  fullSeriesButton: "Watch the full series",
  fullSeriesTitle: "Watch the complete series",
  fullSeriesNote: "Every episode in one go. Made for classrooms and group screenings.",
  goalsEyebrow: "The Global Goals",
  goalsHeading: "Explore the 17 goals",
  goalsIntro: "Each goal has its own stories, an activity and quizzes.",
  comingSoon: "Coming soon",
  sections: {
    watch: "Watch",
    activities: "Put your knowledge into action",
    quizzes: "Quizzes",
    more: "More information",
    related: "Related",
  },
  signUp: {
    nudge: "Watched a story? Try the activity and quizzes next. It’s free.",
    title: "Sign up to practise",
    text: "Activities and quizzes are for TerraLearn learners. It’s free, and your progress is saved.",
    button: "Sign up free",
    logIn: "I already have an account",
  },
};

/** How many words a count needs: “1 story”, “2 stories”. */
export function countLabel(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}
