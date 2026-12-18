"use client";

import { useRowLabel } from "@payloadcms/ui";

/** Shows each FAQs-page question by its words in /admin, not "Question 01". */
export function FaqQuestionRowLabel() {
  const { data, rowNumber } = useRowLabel<{ question?: string }>();
  const question = data?.question?.trim() || `Question ${String((rowNumber ?? 0) + 1).padStart(2, "0")}`;
  return <span>{question}</span>;
}
