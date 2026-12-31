import type { LibraryPicture } from "@/components/pages/library/library-content";

/**
 * The Topics layout, first made for the SDG Series: a subject page
 * (/categories/<subject>) with the full series to watch and a box per
 * topic, and a page per topic (/categories/<subject>/<topic>) with
 * fold-out sections. A section with nothing in it is left out. The words
 * and the topics are edited on the subject in /admin → Categories.
 * (Types keep the SDG names: a topic is an SdgGoal.)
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

/**
 * One quiz question. `correct` lists the right options (by position); more
 * than one makes it a "tick all that apply" question.
 */
export type SdgQuizQuestion = { key: string; question: string; answers: string[]; correct: number[]; why: string };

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
  /** The topic quiz: its questions, in order. */
  questions: SdgQuizQuestion[];
  more: { html: string; video: SdgVideo | null; links: SdgLink[] };
  related: SdgLink[];
  /** True once the goal has a video, an activity or a quiz; until then it shows “Coming soon”. */
  live: boolean;
};

export type SdgSeriesWords = {
  /** What a topic is called: “Goal” for the SDG Series, “Topic” by default. */
  topicWord: string;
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
  topicWord: "Goal",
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

/** The designed words for a subject that isn't the SDG Series. */
export const DEFAULT_TOPIC_WORDS: SdgSeriesWords = {
  ...DEFAULT_SDG_WORDS,
  topicWord: "Topic",
  eyebrow: "A TerraLearn subject",
  goalsEyebrow: "Topics",
  goalsHeading: "Explore the topics",
  goalsIntro: "Each topic has its own stories, an activity and quizzes.",
};

/** How many words a count needs: “1 story”, “2 stories”. */
export function countLabel(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}
