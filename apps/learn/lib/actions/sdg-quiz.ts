"use server";

import { z } from "zod";
import { markQuiz, recordQuizScore } from "@terralearn/lms";
import { findSdgSeries, quizKey } from "@/lib/learner/sdg";
import { requireLmsActor } from "./auth-helper";
import { toActionError, validationError, type ActionResult } from "./types";

const submissionSchema = z.object({
  seriesSlug: z.string().trim().min(1).max(160),
  goalSlug: z.string().trim().min(1).max(160),
  /** The options ticked for each question, in order. */
  answers: z.array(z.array(z.number().int().min(0).max(7)).max(8)).max(200),
});

export type QuizResult = {
  score: number;
  total: number;
  best: number;
  questions: { correct: boolean; rightAnswers: number[]; why: string }[];
};

/** Marks a child's topic quiz on the server (against the questions in /admin) and saves their best score. */
export async function submitSdgQuiz(input: z.input<typeof submissionSchema>): Promise<ActionResult<QuizResult>> {
  try {
    const data = submissionSchema.parse(input);
    const actor = await requireLmsActor();
    const series = await findSdgSeries(data.seriesSlug);
    const goal = series?.goals.find((entry) => entry.slug === data.goalSlug);
    const questions = goal?.questions ?? [];
    if (!goal || questions.length === 0 || data.answers.length !== questions.length) {
      return validationError("This quiz has changed. Please reload the page.");
    }
    const marked = markQuiz({ questions }, data.answers);
    const saved = await recordQuizScore(actor, { quizKey: quizKey(goal.slug), score: marked.score, total: marked.total });
    return {
      ok: true,
      data: {
        score: marked.score,
        total: marked.total,
        best: saved.best,
        questions: questions.map((question, index) => ({ correct: marked.correct[index] === true, rightAnswers: question.correct, why: question.why })),
      },
    };
  } catch (error) {
    if (error instanceof z.ZodError) return validationError("Something about that didn’t look right. Please try again.");
    return toActionError(error);
  }
}
