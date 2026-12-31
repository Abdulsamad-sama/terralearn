import { z } from "zod";
import { prisma } from "@terralearn/db";
import type { LmsActor } from "@terralearn/auth";
import { lagosDay } from "./learner-journey";

/**
 * Topic quizzes in the learning app (each topic has one: its questions).
 * The questions are made in the website's /admin; the app checks the answers on the server and
 * keeps each child's best score here.
 */

export interface QuizToMark {
  /** The right options of each question, by position. Several make it “tick all that apply”. */
  questions: { correct: readonly number[] }[];
}

/**
 * How many questions are right. A question is right when the options ticked
 * are exactly its right ones (for “tick all that apply”: all of them and no
 * others). Missing answers count as wrong.
 */
export function markQuiz(quiz: QuizToMark, answers: readonly (readonly number[])[]): { score: number; total: number; correct: boolean[] } {
  const correct = quiz.questions.map((question, index) => {
    const ticked = new Set(answers[index] ?? []);
    return ticked.size === question.correct.length && question.correct.every((option) => ticked.has(option));
  });
  return { score: correct.filter(Boolean).length, total: quiz.questions.length, correct };
}

const scoreSchema = z
  .object({
    quizKey: z.string().trim().min(3).max(240),
    score: z.number().int().min(0),
    total: z.number().int().min(1).max(200),
  })
  .refine((value) => value.score <= value.total, { message: "Score is more than the total." });

async function ownLearnerProfileId(actor: LmsActor): Promise<string> {
  if (actor.role !== "LEARNER") throw new Error("Forbidden: only a learner can do this.");
  const profile = await prisma.learnerProfile.findUnique({ where: { userId: actor.id }, select: { id: true } });
  if (!profile) throw new Error("Learner profile not found.");
  return profile.id;
}

/** Saves a finished quiz (keeping the best score) and counts today as a learning day. Returns the best score. */
export async function recordQuizScore(actor: LmsActor, input: z.input<typeof scoreSchema>, now = new Date()): Promise<{ best: number; total: number }> {
  const { quizKey, score, total } = scoreSchema.parse(input);
  const learnerProfileId = await ownLearnerProfileId(actor);
  const key = { learnerProfileId_quizKey: { learnerProfileId, quizKey } };
  const existing = await prisma.quizScore.findUnique({ where: key, select: { best: true, total: true } });
  // A quiz edited in /admin can change its total; then the new attempt counts.
  const best = existing && existing.total === total ? Math.max(existing.best, score) : score;
  const day = new Date(`${lagosDay(now)}T00:00:00Z`);
  await prisma.$transaction([
    prisma.quizScore.upsert({
      where: key,
      create: { learnerProfileId, quizKey, best, total, lastTakenAt: now },
      update: { best, total, attempts: { increment: 1 }, lastTakenAt: now },
    }),
    prisma.learningDay.upsert({
      where: { learnerProfileId_day: { learnerProfileId, day } },
      create: { learnerProfileId, day },
      update: {},
    }),
  ]);
  return { best, total };
}

/** The child's best quiz scores, by quiz key. */
export async function getQuizScores(actor: LmsActor): Promise<Record<string, { best: number; total: number }>> {
  const learnerProfileId = await ownLearnerProfileId(actor);
  const rows = await prisma.quizScore.findMany({ where: { learnerProfileId }, select: { quizKey: true, best: true, total: true } });
  return Object.fromEntries(rows.map((row) => [row.quizKey, { best: row.best, total: row.total }]));
}
