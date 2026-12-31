"use client";

import { useMemo, useState } from "react";
import type { FeedSubject } from "@/lib/learner/feed";
import { Icon } from "./learner-icons";
import { SubjectCard } from "./subject-card";

/** The Learning Library tab: search, My class / All classes, and the subject boxes. */
export function LibraryBrowser({ subjects, classCode, className }: { subjects: FeedSubject[]; classCode: string | null; className: string | null }) {
  const [query, setQuery] = useState("");
  const [mine, setMine] = useState(Boolean(classCode));
  const shown = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return subjects.filter((s) => {
      if (mine && classCode && s.classes.length > 0 && !s.classes.includes(classCode)) return false;
      const text = [s.name, s.description, ...s.episodes.map((e) => `${e.title} ${e.description}`)].join(" ").toLowerCase();
      return words.every((w) => text.includes(w));
    });
  }, [subjects, query, mine, classCode]);

  return (
    <>
      <div className="lsearch">
        <Icon name="search" />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search subjects and stories" aria-label="Search the Learning Library" />
      </div>
      {classCode ? (
        <div className="lpills" role="group" aria-label="Which classes">
          <button type="button" aria-pressed={mine} onClick={() => setMine(true)}>My class ({className})</button>
          <button type="button" aria-pressed={!mine} onClick={() => setMine(false)}>All classes</button>
        </div>
      ) : null}
      {shown.length > 0 ? (
        <div className="lgrid">{shown.map((s) => <SubjectCard key={s.slug} subject={s} />)}</div>
      ) : (
        <p className="lempty"><Icon name="search" />Nothing matches that yet. Try another word{mine ? ", or look at All classes" : ""}.</p>
      )}
    </>
  );
}
