"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Play } from "lucide-react";
import { SdgPlayer } from "@/components/pages/sdg/sdg-player";
import { SdgSquare } from "@/components/pages/sdg/sdg-visuals";
import { countLabel, type SdgSeries } from "@/components/pages/sdg/sdg-content";

/**
 * SDG SERIES PAGE (/categories/<series>): the title, “Watch the full
 * series” (a pop-up that plays every video in turn, for group screenings)
 * and the 17 goals. A goal with nothing in it yet shows “Coming soon”.
 */
export function SdgSeriesPage({ series, backLabel }: { series: SdgSeries; backLabel: string }) {
  const [playing, setPlaying] = useState<number | null>(null);
  const { words } = series;
  const canWatch = series.fullSeries.length > 0;

  return (
    <div className="bg-white pb-28 font-rounded text-tl-ink">
      <nav aria-label="Breadcrumb" className="flex justify-center gap-2 px-6 pt-9 text-sm font-bold text-tl-ink-3">
        <Link href="/explore" className="text-tl-ink-2 hover:text-tl-blue-dark">{backLabel}</Link>
        <ChevronRight aria-hidden="true" className="size-4 self-center" />
        <span aria-current="page">{series.name}</span>
      </nav>

      <section aria-labelledby="series-title" className="mx-auto grid max-w-5xl justify-items-center px-6 pt-10 text-center">
        <p className="text-tl-eyebrow text-tl-ink-2">{words.eyebrow}</p>
        <h1 id="series-title" className="mt-4 text-tl-hero text-tl-ink">{series.name}</h1>
        {series.description ? <p className="mt-6 max-w-2xl text-xl leading-relaxed font-semibold text-tl-ink-2">{series.description}</p> : null}
        {canWatch ? (
          <button
            type="button"
            onClick={() => setPlaying(0)}
            className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-tl-blue px-6 font-extrabold text-white shadow-tl-press-blue hover:bg-tl-blue-text focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/40"
          >
            <Play aria-hidden="true" className="size-4 fill-current" />
            {words.fullSeriesButton}
          </button>
        ) : null}
      </section>

      {canWatch ? (
        <div className="mx-auto max-w-5xl px-6">
          <button
            type="button"
            onClick={() => setPlaying(0)}
            aria-label={`${words.fullSeriesTitle}: ${countLabel(series.fullSeries.length, "video", "videos")}`}
            className="group relative mt-14 block aspect-video w-full overflow-hidden rounded-3xl bg-tl-blue-tint focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/40 md:aspect-2/1"
          >
            {series.fullSeriesPicture ? (
              // eslint-disable-next-line @next/next/no-img-element -- media can come from any CMS host
              <img src={series.fullSeriesPicture.url} alt="" className="absolute inset-0 size-full object-cover object-top transition-transform duration-500 group-hover:scale-102" />
            ) : null}
            <span aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-tl-ink/70" />
            <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
              <span className="grid size-18 place-items-center rounded-full bg-white text-tl-blue-dark shadow-tl-card transition-transform group-hover:scale-105">
                <Play className="ml-1 size-7 fill-current" />
              </span>
            </span>
            <span className="absolute bottom-6 left-6 grid gap-1 text-left text-white md:bottom-8 md:left-9">
              <span className="font-display text-2xl leading-tight font-extrabold tracking-tight md:text-3xl">{words.fullSeriesTitle}</span>
              <span className="hidden font-bold opacity-90 sm:block">
                {countLabel(series.fullSeries.length, "video", "videos")} · {words.fullSeriesNote}
              </span>
            </span>
          </button>
        </div>
      ) : null}

      <section aria-labelledby="goals-title" className="mx-auto mt-24 max-w-5xl px-6">
        <div className="grid justify-items-center text-center">
          <p className="text-tl-eyebrow text-tl-ink-2">{words.goalsEyebrow}</p>
          <h2 id="goals-title" className="mt-3 font-display text-4xl font-extrabold tracking-tight md:text-5xl">{words.goalsHeading}</h2>
          <p className="mt-3 text-lg font-semibold text-tl-ink-2">{words.goalsIntro}</p>
        </div>
        <ul className="mt-10 grid grid-cols-3 gap-x-3 gap-y-8 sm:grid-cols-4 sm:gap-x-5 lg:grid-cols-6">
          {series.goals.map((goal) => {
            const body = (
              <>
                <SdgSquare goal={goal} className={goal.live ? "transition-transform group-hover:-translate-y-1 group-hover:shadow-tl-card" : "opacity-50"} />
                <span className={`mt-2.5 font-display text-sm leading-tight font-extrabold sm:text-lg ${goal.live ? "text-tl-ink" : "text-tl-ink-3"}`}>
                  {goal.name}
                </span>
                {goal.live ? (
                  <span className="text-sm font-extrabold text-tl-blue-text">
                    {goal.videos.length > 0 ? countLabel(goal.videos.length, "story", "stories") : "Explore"}
                  </span>
                ) : (
                  <span className="mt-1 self-start rounded-full border-2 border-tl-ink px-1.5 py-0.5 text-xs font-extrabold tracking-wide whitespace-nowrap text-tl-ink uppercase sm:px-2 sm:tracking-widest">
                    {words.comingSoon}
                  </span>
                )}
              </>
            );
            return (
              <li key={goal.number} className="flex">
                {goal.live ? (
                  <Link
                    href={`/categories/${series.slug}/${goal.slug}`}
                    aria-label={`${words.topicWord} ${goal.number}: ${goal.name}`}
                    className="group flex w-full flex-col items-start gap-1 rounded-3xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/40"
                  >
                    {body}
                  </Link>
                ) : (
                  <div className="flex w-full flex-col items-start gap-1">
                    <span className="sr-only">{words.topicWord} {goal.number}:</span>
                    {body}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <SdgPlayer videos={series.fullSeries} index={playing} onIndexChange={setPlaying} onClose={() => setPlaying(null)} />
    </div>
  );
}
