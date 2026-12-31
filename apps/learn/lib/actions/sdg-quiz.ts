"use server";

import { z } from "zod";
import { markQuiz, recordQuizScore } from "@terralearn/lms";
import { findSdgSeries, quizKey } from "@/lib/learner/sdg";
import { requireLmsActor } from "./auth-helper";
import { toActionError, validationError, type ActionResult } from "./types";

const submissionSchema = z.object({
  seriesSlug: z.string().trim().min(1).max(160),
  goalSlug: z.string().trim().min(1).max(160),
  quizKey: z.string().trim().min(1).max(80),
  answers: z.array(z.number().int().min(-1).max(3)).max(200),
});

export type QuizResult = {
  score: number;
  total: number;
  best: number;
  questions: { correct: boolean; rightAnswer: number; why: string }[];
};

/** Marks a child's quiz on the server (against the quiz in /admin) and saves their best score. */
export async function submitSdgQuiz(input: z.input<typeof submissionSchema>): Promise<ActionResult<QuizResult>> {
  try {
    const data = submissionSchema.parse(input);
    const actor = await requireLmsActor();
    const series = await findSdgSeries(data.seriesSlug);
    const goal = series?.goals.find((entry) => entry.slug === data.goalSlug);
    const quiz = goal?.quizzes.find((entry) => entry.key === data.quizKey);
    if (!quiz) return validationError("This quiz has changed. Please reload the page.");
    const marked = markQuiz(quiz, data.answers);
    const saved = await recordQuizScore(actor, { quizKey: quizKey(data.goalSlug, quiz.key), score: marked.score, total: marked.total });
    return {
      ok: true,
      data: {
        score: marked.score,
        total: marked.total,
        best: saved.best,
        questions: quiz.questions.map((question, index) => ({ correct: marked.correct[index] === true, rightAnswer: question.correct, why: question.why })),
      },
    };
  } catch (error) {
    if (error instanceof z.ZodError) return validationError("Something about that didn’t look right. Please try again.");
    return toActionError(error);
  }
}
