import "server-only";
import { getQuizScores } from "@terralearn/lms";
import type { LmsActor } from "@terralearn/auth";
import { LibraryUnavailableError } from "./feed";
import { findSdgSeries, quizKey, type SdgSeries } from "./sdg";

export interface SdgSeriesPage {
  series: SdgSeries;
  /** The child's best quiz scores, by quiz key. */
  scores: Record<string, { best: number; total: number }>;
  /** Goals where the child has finished every quiz. */
  doneGoals: number[];
}

/** The SDG Series at this address with the child's quiz scores, or null if the subject isn't a goals series (or the website can't be read). */
export async function loadSdgSeries(slug: string, actor: LmsActor): Promise<SdgSeriesPage | null> {
  const series = await findSdgSeries(slug).catch((error: unknown) => {
    if (error instanceof LibraryUnavailableError) {
      console.error(error.message, error.cause);
      return null;
    }
    throw error;
  });
  if (!series) return null;
  const scores = await getQuizScores(actor);
  const doneGoals = series.goals
    .filter((goal) => goal.quizzes.length > 0 && goal.quizzes.every((quiz) => scores[quizKey(goal.slug, quiz.key)]))
    .map((goal) => goal.number);
  return { series, scores, doneGoals };
}
