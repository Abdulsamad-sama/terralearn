"use client";

import { useState, useTransition } from "react";
import { completeChallenge } from "@/lib/actions/learner-home";
import type { HomeWords } from "@/lib/learner/feed";
import { Icon } from "./learner-icons";

/** Challenge of the week, with the button that ticks it off. Words come from /admin → Learning app home. */
export function ChallengeCard({ words, done }: { words: HomeWords["challenge"]; done: boolean }) {
  const [isDone, setDone] = useState(done);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="lchal">
      <div>
        <p className="lk"><Icon name="trophy" />{words.label}</p>
        <h3>{words.prompt}</h3>
        {isDone ? (
          <p className="lchal-done" role="status"><Icon name="check" />{words.doneMessage}</p>
        ) : (
          <button
            type="button"
            className="btn pri"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const result = await completeChallenge(words.prompt);
                if (result.ok) setDone(true);
                else setError(result.message);
              })
            }
          >
            {words.buttonLabel}
          </button>
        )}
        {error ? <p className="err" role="alert">{error}</p> : null}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/mascots/nini.webp" alt="" width={206} height={720} />
    </div>
  );
}
