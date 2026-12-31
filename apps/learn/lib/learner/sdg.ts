import "server-only";
import { z } from "zod";
import { WEBSITE_URL } from "@/lib/brand";
import { LibraryUnavailableError } from "./feed";

/**
 * The SDG Series, read from the website (/api/learn/sdg), where the goals
 * are edited in /admin → SDG goals. Checked with Zod because it comes from
 * another app. Quiz answers stay on the server: pages pass questions to
 * the browser without them, and answers are marked by a server action.
 */

const picture = z.object({ url: z.string().url(), alt: z.string() }).nullable();
const video = z.object({ key: z.string(), title: z.string(), kind: z.enum(["youtube", "file", "embed"]), src: z.string(), picture });
const link = z.object({ key: z.string(), title: z.string(), description: z.string(), url: z.string().url() });
const question = z.object({ key: z.string(), question: z.string(), answers: z.array(z.string()).min(2).max(4), correct: z.number().int().min(0), why: z.string() });
const quiz = z.object({ key: z.string(), title: z.string(), questions: z.array(question).min(1) });

const goalSchema = z.object({
  number: z.number().int(),
  slug: z.string(),
  name: z.string(),
  colour: z.string().regex(/^#[0-9a-f]{6}$/i),
  darkText: z.boolean(),
  icon: z.string(),
  description: z.string(),
  videos: z.array(video),
  activities: z.array(link),
  quizzes: z.array(quiz),
  more: z.object({ html: z.string(), video: video.nullable(), links: z.array(link) }),
  related: z.array(link),
  live: z.boolean(),
});

const seriesSchema = z.object({
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  words: z.object({
    // Older websites don't send it.
    topicWord: z.string().default("Goal"),
    eyebrow: z.string(),
    fullSeriesButton: z.string(),
    fullSeriesTitle: z.string(),
    fullSeriesNote: z.string(),
    goalsEyebrow: z.string(),
    goalsHeading: z.string(),
    goalsIntro: z.string(),
    comingSoon: z.string(),
    sections: z.object({ watch: z.string(), activities: z.string(), quizzes: z.string(), more: z.string(), related: z.string() }),
  }),
  fullSeries: z.array(video),
  fullSeriesPicture: picture,
  goals: z.array(goalSchema),
});

export type SdgVideo = z.infer<typeof video>;
export type SdgQuiz = z.infer<typeof quiz>;
export type SdgGoal = z.infer<typeof goalSchema>;
export type SdgSeries = z.infer<typeof seriesSchema>;

/** A quiz as the browser gets it: no right answers, no explanations. */
export type QuizForChild = { key: string; title: string; questions: { key: string; question: string; answers: string[] }[] };
export const withoutAnswers = (q: SdgQuiz): QuizForChild => ({
  key: q.key,
  title: q.title,
  questions: q.questions.map(({ key, question: text, answers }) => ({ key, question: text, answers })),
});

/** The quiz's key in the child's saved scores. */
export const quizKey = (goalSlug: string, key: string) => `${goalSlug}:${key}`;

/** Every SDG series, cached for five minutes. Throws LibraryUnavailableError if the website can't be read. */
export async function getSdgFeed(): Promise<SdgSeries[]> {
  let response: Response;
  try {
    response = await fetch(`${WEBSITE_URL}/api/learn/sdg`, { next: { revalidate: 300 } });
  } catch (error) {
    throw new LibraryUnavailableError("Could not reach the website for the SDG Series.", { cause: error });
  }
  // An older website without the SDG Series: every subject keeps its list of episodes.
  if (response.status === 404) return [];
  if (!response.ok) throw new LibraryUnavailableError(`The website answered ${response.status} for the SDG Series.`);
  const parsed = z.object({ series: z.array(seriesSchema) }).safeParse(await response.json());
  if (!parsed.success) throw new LibraryUnavailableError("The SDG Series from the website was not in the expected shape.", { cause: parsed.error });
  return parsed.data.series;
}

/** The series at this address, or null if that subject isn't a goals series. */
export async function findSdgSeries(slug: string): Promise<SdgSeries | null> {
  const all = await getSdgFeed();
  return all.find((series) => series.slug === slug) ?? null;
}
