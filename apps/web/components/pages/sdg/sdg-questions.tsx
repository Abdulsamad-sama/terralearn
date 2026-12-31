"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import type { SdgQuizQuestion } from "@/components/pages/sdg/sdg-content";

const LETTERS = "ABCDEFGH";

/**
 * The topic's quiz for website visitors: every question with its options,
 * to read and tick. Checking the answers asks them to sign up (the quiz is
 * marked in the learning app), so the right answers never reach this page.
 * `multiple` marks a “tick all that apply” question.
 */
export function SdgQuestionsPreview({
  questions,
  checkLabel,
  onCheck,
}: {
  questions: (Pick<SdgQuizQuestion, "key" | "question" | "answers"> & { multiple: boolean })[];
  checkLabel: string;
  onCheck: () => void;
}) {
  const [chosen, setChosen] = useState<Record<string, number[]>>({});
  const toggle = (key: string, index: number, multiple: boolean) =>
    setChosen((current) => {
      const picked = current[key] ?? [];
      if (!multiple) return { ...current, [key]: [index] };
      return { ...current, [key]: picked.includes(index) ? picked.filter((entry) => entry !== index) : [...picked, index] };
    });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onCheck();
      }}
    >
      <ol className="grid">
        {questions.map((question, number) => (
          <li key={question.key} className="border-t border-tl-line py-7 first:border-t-0 first:pt-1">
            <fieldset>
              <legend className="contents">
                <span className="block text-sm font-bold tracking-widest text-tl-ink-3 uppercase">Question {number + 1}</span>
                <span className="mt-2 block text-xl leading-snug font-extrabold text-tl-ink">{question.question}</span>
                {question.multiple ? <span className="mt-1 block text-sm font-bold text-tl-blue-text">Tick all that apply.</span> : null}
              </legend>
              <div className="mt-4 grid gap-1">
                {question.answers.map((answer, index) => {
                  const picked = (chosen[question.key] ?? []).includes(index);
                  return (
                    <label key={index} className="flex cursor-pointer items-start gap-4 rounded-xl px-1 py-2.5 hover:bg-tl-blue-tint/50">
                      <input
                        type={question.multiple ? "checkbox" : "radio"}
                        name={question.key}
                        checked={picked}
                        onChange={() => toggle(question.key, index, question.multiple)}
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-0.5 grid size-6 shrink-0 place-items-center border-2 text-white peer-focus-visible:ring-4 peer-focus-visible:ring-tl-blue/40",
                          question.multiple ? "rounded-md" : "rounded-full",
                          picked ? "border-tl-blue bg-tl-blue" : "border-tl-line bg-white",
                        )}
                      >
                        {picked ? <Check className="size-4" strokeWidth={3} /> : null}
                      </span>
                      <span className="text-lg leading-snug text-tl-ink">
                        {LETTERS[index]}. {answer}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
      <button
        type="submit"
        className="mt-2 inline-flex min-h-11 items-center rounded-full bg-tl-blue px-6 font-extrabold text-white hover:bg-tl-blue-text focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/40"
      >
        {checkLabel}
      </button>
    </form>
  );
}
