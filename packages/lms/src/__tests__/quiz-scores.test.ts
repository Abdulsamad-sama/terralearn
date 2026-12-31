import { describe, expect, it } from "vitest";
import { markQuiz } from "../quiz-scores";

describe("markQuiz", () => {
  const quiz = { questions: [{ correct: 1 }, { correct: 0 }, { correct: 2 }] };

  it("counts the right answers", () => {
    expect(markQuiz(quiz, [1, 0, 0])).toEqual({ score: 2, total: 3, correct: [true, true, false] });
  });

  it("counts missing answers as wrong", () => {
    expect(markQuiz(quiz, [1])).toMatchObject({ score: 1, total: 3 });
  });
});
