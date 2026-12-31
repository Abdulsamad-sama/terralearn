import { describe, expect, it } from "vitest";
import { markQuiz } from "../quiz-scores";

describe("markQuiz", () => {
  const quiz = { questions: [{ correct: [1] }, { correct: [0] }, { correct: [0, 2] }] };

  it("counts the right answers", () => {
    expect(markQuiz(quiz, [[1], [0], [2, 0]])).toEqual({ score: 3, total: 3, correct: [true, true, true] });
  });

  it("needs every right option, and no others, for a tick-all-that-apply question", () => {
    expect(markQuiz(quiz, [[1], [0], [0]]).correct[2]).toBe(false);
    expect(markQuiz(quiz, [[1], [0], [0, 1, 2]]).correct[2]).toBe(false);
  });

  it("counts missing answers as wrong", () => {
    expect(markQuiz(quiz, [[1]])).toMatchObject({ score: 1, total: 3 });
  });
});
