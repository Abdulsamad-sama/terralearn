import { describe, expect, it } from "vitest";
import { parsePastedQuestions } from "./parse-questions";

describe("parsePastedQuestions", () => {
  it("reads QUESTION headings, the question and its lettered options", () => {
    const text = `QUESTION 1

Why could the flood at Mama Titi's shop push her family into financial difficulty?
A. Because all businesses must close after a flood
B. Because she may lose both her goods and the income needed to support her family
C. Because customers will no longer need the products she sells


QUESTION 2

Why might two shop owners recover at different speeds?
A) One may have more savings
b. Floods always cause equal losses`;
    expect(parsePastedQuestions(text)).toEqual([
      {
        question: "Why could the flood at Mama Titi's shop push her family into financial difficulty?",
        answers: [
          { text: "Because all businesses must close after a flood", correct: false },
          { text: "Because she may lose both her goods and the income needed to support her family", correct: false },
          { text: "Because customers will no longer need the products she sells", correct: false },
        ],
      },
      {
        question: "Why might two shop owners recover at different speeds?",
        answers: [
          { text: "One may have more savings", correct: false },
          { text: "Floods always cause equal losses", correct: false },
        ],
      },
    ]);
  });

  it("works without headings or blank lines, and with numbered questions", () => {
    const parsed = parsePastedQuestions("1. Safe water?\nA. Boiled\nB. Pond\n2. Dirty water?\nA. Rubbish\nB. Clouds");
    expect(parsed.map((question) => question.question)).toEqual(["Safe water?", "Dirty water?"]);
    expect(parsed[1]?.answers).toHaveLength(2);
  });

  it("leaves out a question with fewer than two options", () => {
    expect(parsePastedQuestions("QUESTION 1\nOnly a question?\nA. One option")).toEqual([]);
  });
});
