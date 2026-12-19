"use client";

import { useState } from "react";
import { NIGERIAN_STATES } from "@terralearn/lms/options";

/** All 36 states and the FCT, with search and an "All of Nigeria" shortcut. */
export function StatesPicker({ selected, onChange }: { selected: string[]; onChange: (next: string[]) => void }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = NIGERIAN_STATES.filter((s) => !q || s.toLowerCase().includes(q));
  const all = selected.length === NIGERIAN_STATES.length;
  const summary = all
    ? "All 36 states and the FCT selected"
    : selected.length
      ? `${selected.length} selected: ${selected.slice(0, 4).join(", ")}${selected.length > 4 ? ` and ${selected.length - 4} more` : ""}`
      : "None selected yet";

  return (
    <div>
      <span className="l" id="states-label">Where do you run your programme?</span>
      <p className="hint states-hint">Pick every state you work in.</p>
      <div className="stbar">
        <div className="in">
          <input type="search" placeholder="Search states" aria-label="Search states" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <button type="button" className="allst" aria-pressed={all} onClick={() => onChange(all ? [] : [...NIGERIAN_STATES])}>
          All of Nigeria
        </button>
      </div>
      <div className="states" role="group" aria-labelledby="states-label">
        {shown.length ? (
          shown.map((s) => {
            const on = selected.includes(s);
            return (
              <button key={s} type="button" aria-pressed={on} onClick={() => onChange(on ? selected.filter((x) => x !== s) : [...selected, s])}>
                {s}
              </button>
            );
          })
        ) : (
          <p className="hint">No state matches that search.</p>
        )}
      </div>
      <p className="hint mt-s" aria-live="polite">{summary}</p>
    </div>
  );
}
