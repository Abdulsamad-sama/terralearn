"use client";

import { useRowLabel } from "@payloadcms/ui";

const LETTERS = "ABCDEFGH";

/** /admin → a topic → Quizzes: “Question 1: Why could the flood…”, with how many right answers are ticked. */
export function QuestionRowLabel() {
  const { data, rowNumber } = useRowLabel<{ question?: string; answers?: { correct?: boolean | null }[] | null }>();
  const ticked = (data?.answers ?? []).filter((answer) => answer?.correct === true).length;
  const status = ticked === 0 ? " · tick the right answer" : ticked > 1 ? " · tick all that apply" : "";
  return (
    <span>
      Question {(rowNumber ?? 0) + 1}: {data?.question?.trim() || "(new)"}
      <span style={{ opacity: 0.6 }}>{status}</span>
    </span>
  );
}

/** An option's row: “B. Because she may lose…  ✓ right answer”. */
export function OptionRowLabel() {
  const { data, rowNumber } = useRowLabel<{ text?: string; correct?: boolean | null }>();
  return (
    <span>
      {LETTERS[rowNumber ?? 0] ?? ""}. {data?.text?.trim() || "(new option)"}
      {data?.correct ? <strong style={{ color: "#2f7a22" }}> ✓ right answer</strong> : null}
    </span>
  );
}
