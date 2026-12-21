"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  ALL_CLASS_LEVELS,
  CLASS_LEVELS,
  type ClassLevel,
  type LibraryContent,
  type LibrarySubject,
} from "@/components/pages/library/library-content";
import { ClassTags, SubjectArt } from "@/components/pages/library/subject-visuals";

type Filters = { subject: string; level: ClassLevel | null; query: string };

/** The subjects that match the chosen subject, class and search words. */
export function matchSubjects(subjects: readonly LibrarySubject[], { subject, level, query }: Filters): LibrarySubject[] {
  const words = query.trim().toLowerCase();
  return subjects.filter(
    (item) =>
      (!subject || item.slug === subject) &&
      (!level || item.classes.includes(level)) &&
      (!words || item.searchText.includes(words)),
  );
}

const pill =
  "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-left text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/30";
const pillState = (on: boolean) =>
  on ? "border-tl-blue bg-tl-blue text-white" : "border-tl-ink/12 bg-white text-tl-ink-2 hover:bg-tl-blue-tint hover:text-tl-blue-dark";

/**
 * LEARNING LIBRARY › the search box, the filter panel and the subject
 * boxes. Subjects with episodes open their own page; the others say
 * "Coming soon". Everything is filtered here in the browser.
 */
export function LibraryBrowser({
  top,
  content,
  subjects,
}: {
  top: ReactNode;
  content: LibraryContent;
  subjects: LibrarySubject[];
}) {
  const [filters, setFilters] = useState<Filters>({ subject: "", level: null, query: "" });
  const [panelOpen, setPanelOpen] = useState(false);
  const shown = useMemo(() => matchSubjects(subjects, filters), [subjects, filters]);
  const searchId = useId();
  const panelId = useId();
  const { filters: words, results } = content;

  const count = `${shown.length} ${shown.length === 1 ? "subject" : "subjects"}`;
  const chosenSubject = subjects.find((item) => item.slug === filters.subject);
  const heading = [chosenSubject?.name ?? results.allHeading, filters.level ? CLASS_LEVELS[filters.level] : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <section aria-labelledby="library-title" className="px-6 pt-16 text-center lg:pt-24">
        {top}
        <div role="search" className="relative mx-auto mt-9 max-w-xl">
          <label htmlFor={searchId} className="sr-only">Search the library</label>
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-tl-ink-3" strokeWidth={2.5} />
          <input
            id={searchId}
            type="search"
            value={filters.query}
            onChange={(event) => setFilters((current) => ({ ...current, query: event.target.value }))}
            placeholder={content.hero.searchPlaceholder}
            className="min-h-14 w-full rounded-full border border-tl-ink/10 bg-white pr-5 pl-13 text-lg font-semibold text-tl-ink shadow-tl-rest placeholder:text-tl-ink-3 focus:border-tl-blue focus:ring-4 focus:ring-tl-blue/20 focus:outline-none"
          />
        </div>
      </section>

      <div className="mx-auto max-w-7xl gap-8 px-6 pt-14 pb-24 lg:flex lg:items-start lg:px-10">
        <div className="lg:w-68 lg:shrink-0">
          <button
            type="button"
            aria-expanded={panelOpen}
            aria-controls={panelId}
            onClick={() => setPanelOpen((open) => !open)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-tl-ink/15 bg-white px-4.5 font-extrabold text-tl-ink lg:hidden"
          >
            <SlidersHorizontal aria-hidden="true" className="size-4.5" strokeWidth={2.5} />
            {words.heading}
          </button>
          <aside
            id={panelId}
            aria-label={words.heading}
            className={cn(
              "mt-4 rounded-3xl border border-tl-ink/7 bg-white px-6 pt-5 pb-4 shadow-tl-float lg:sticky lg:top-26 lg:mt-0 lg:block",
              panelOpen ? "block" : "hidden",
            )}
          >
            <div className="flex items-baseline justify-between border-b border-tl-line pb-4">
              <p className="text-lg font-extrabold">{words.heading}</p>
              <p className="text-sm font-semibold text-tl-ink-3">{count}</p>
            </div>
            <FilterGroup label={words.subjectLabel}>
              <button
                type="button"
                aria-pressed={!filters.subject}
                onClick={() => setFilters((current) => ({ ...current, subject: "" }))}
                className={cn(pill, pillState(!filters.subject))}
              >
                {words.allSubjectsLabel}
              </button>
              {subjects.map((item) => {
                const on = filters.subject === item.slug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setFilters((current) => ({ ...current, subject: on ? "" : item.slug }))}
                    className={cn(pill, pillState(on))}
                  >
                    {item.name}
                    {item.episodeCount > 0 ? (
                      <span className="text-xs font-extrabold opacity-70">{item.episodeCount}</span>
                    ) : (
                      <span className={cn("rounded-full px-1.5 py-0.5 text-xs leading-none font-extrabold tracking-wider uppercase", on ? "bg-white/25 text-white" : "bg-tl-stone text-tl-ink-3")}>
                        {words.soonTag}
                      </span>
                    )}
                  </button>
                );
              })}
            </FilterGroup>
            <FilterGroup label={words.classLabel} last>
              {ALL_CLASS_LEVELS.map((level) => {
                const on = filters.level === level;
                return (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setFilters((current) => ({ ...current, level: on ? null : level }))}
                    className={cn(pill, pillState(on))}
                  >
                    {CLASS_LEVELS[level]}
                  </button>
                );
              })}
            </FilterGroup>
            <button
              type="button"
              onClick={() => setFilters({ subject: "", level: null, query: "" })}
              className="mt-3 text-sm font-extrabold text-tl-blue-text underline underline-offset-4 hover:text-tl-blue-dark"
            >
              {words.clearLabel}
            </button>
          </aside>
        </div>

        <section aria-labelledby="library-results" className="mt-10 min-w-0 flex-1 lg:mt-0">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 id="library-results" className="font-display text-3xl font-extrabold tracking-tight">{heading}</h2>
            <p aria-live="polite" className="font-bold text-tl-ink-3">{count}</p>
          </div>
          {shown.length > 0 ? (
            <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {shown.map((item) => (
                <li key={item.slug} className="flex">
                  <SubjectBox subject={item} content={content} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-3xl border border-dashed border-tl-line px-4 py-12 text-center font-semibold text-tl-ink-2">{results.noMatch}</p>
          )}
        </section>
      </div>
    </>
  );
}

function FilterGroup({ label, last = false, children }: { label: string; last?: boolean; children: ReactNode }) {
  return (
    <details open className={cn("group pt-1.5 pb-4", !last && "border-b border-tl-line")}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-extrabold tl-summary">
        {label}
        <ChevronDown aria-hidden="true" className="size-4.5 text-tl-ink-3 transition-transform group-open:rotate-180" strokeWidth={2.5} />
      </summary>
      <div className="flex flex-wrap gap-2">{children}</div>
    </details>
  );
}

/** One subject: a link to its episodes, or a quiet "Coming soon" box. */
function SubjectBox({ subject, content }: { subject: LibrarySubject; content: LibraryContent }) {
  const live = subject.episodeCount > 0;
  const body = (
    <>
      <SubjectArt subject={subject} showPicture={live} />
      <div className="flex flex-1 flex-col px-2 pt-4 pb-2">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-2xl leading-tight font-extrabold tracking-tight text-tl-ink">{subject.name}</h3>
          {live ? (
            <span className="shrink-0 text-sm font-extrabold text-tl-blue-text">
              {subject.episodeCount} {content.results.episodesWord}
            </span>
          ) : null}
        </div>
        {subject.description ? <p className="mt-2 leading-relaxed text-tl-ink-2">{subject.description}</p> : null}
        {live ? <ClassTags classes={subject.classes} className="mt-4" /> : null}
        {live ? (
          <span className="mt-auto inline-flex items-center gap-1.5 pt-5 font-extrabold text-tl-blue-text">
            {content.results.watchLink}
            <ArrowRight aria-hidden="true" className="size-4.5 transition-transform group-hover:translate-x-1" strokeWidth={2.5} />
          </span>
        ) : (
          <span className="mt-auto self-start pt-5">
            <span className="inline-block rounded-full border-2 border-tl-ink px-3 py-1 text-xs font-extrabold tracking-widest text-tl-ink uppercase">
              {content.results.comingSoon}
            </span>
          </span>
        )}
      </div>
    </>
  );
  const box = "flex w-full flex-col rounded-3xl border border-tl-ink/8 bg-white p-3";
  return live ? (
    <Link
      href={`/categories/${subject.slug}`}
      className={cn(box, "group shadow-tl-float transition-transform hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/40")}
    >
      {body}
    </Link>
  ) : (
    <div className={cn(box, "shadow-tl-rest")}>{body}</div>
  );
}
