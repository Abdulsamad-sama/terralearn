/**
 * Turns pasted quiz text into questions, for /admin → a topic → Quizzes →
 * “Paste questions”. Accepts the usual layout:
 *
 *   QUESTION 1
 *   Why could the flood push her family into difficulty?
 *   A. Because all businesses must close after a flood
 *   B. Because she may lose both her goods and her income
 *
 * “QUESTION n” lines (or “1.”, “Q1:”) are optional; a blank line or a new
 * question line starts the next question. Options start with a letter and
 * “.”, “)” or “:”. Nothing is marked right: the editor ticks that after.
 */

export type PastedQuestion = { question: string; answers: { text: string; correct: boolean }[] };

const QUESTION_HEADING = /^\s*(?:question|q)\s*\d+\s*[.:)\-]?\s*$/i;
const QUESTION_PREFIX = /^\s*(?:(?:question|q)\s*)?\d+\s*[.:)\-]\s+/i;
const OPTION = /^\s*\(?([a-h])[.):]\s+(.+)$/i;

export function parsePastedQuestions(text: string): PastedQuestion[] {
  const questions: PastedQuestion[] = [];
  let current: PastedQuestion | null = null;
  const finish = () => {
    if (current && current.question && current.answers.length >= 2) questions.push(current);
    current = null;
  };

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (!line || QUESTION_HEADING.test(line)) {
      if (current && current.answers.length > 0) finish();
      continue;
    }
    const option = OPTION.exec(line);
    if (option?.[2] && current?.question) {
      current.answers.push({ text: option[2].trim(), correct: false });
      continue;
    }
    if (current && current.answers.length > 0) finish();
    const words = line.replace(QUESTION_PREFIX, "");
    if (current) current.question = `${current.question} ${words}`.trim();
    else current = { question: words, answers: [] };
  }
  finish();
  return questions;
}
