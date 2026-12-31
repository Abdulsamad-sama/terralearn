"use client";

import { useState } from "react";
import Link from "next/link";
import type { SdgSeries } from "@/lib/learner/sdg";
import { Icon } from "./learner-icons";
import { SdgPlayer } from "./sdg-player";
import { SdgSquare } from "./sdg-visuals";

const stories = (n: number) => `${n} ${n === 1 ? "story" : "stories"}`;

/** The SDG Series in the learning app: watch the full series, then pick a goal. */
export function SdgSeriesView({ series, doneGoals }: { series: SdgSeries; doneGoals: number[] }) {
  const [playing, setPlaying] = useState<number | null>(null);
  const { words } = series;
  const canWatch = series.fullSeries.length > 0;
  return (
    <>
      <section className="lshero">
        <p className="leye">{words.eyebrow}</p>
        <h1>{series.name}</h1>
        {series.description ? <p>{series.description}</p> : null}
        {canWatch ? (
          <button type="button" className="btn pri" onClick={() => setPlaying(0)}>
            <Icon name="play" />{words.fullSeriesButton}
          </button>
        ) : null}
      </section>

      {canWatch ? (
        <button type="button" className="lcinema" onClick={() => setPlaying(0)} aria-label={`${words.fullSeriesTitle}: ${series.fullSeries.length} videos`}>
          {series.fullSeriesPicture ? <img src={series.fullSeriesPicture.url} alt="" /> : null}
          <span className="lcinema-pl" aria-hidden="true"><Icon name="play" /></span>
          <span className="lcinema-cap"><b>{words.fullSeriesTitle}</b><small>{series.fullSeries.length} videos · {words.fullSeriesNote}</small></span>
        </button>
      ) : null}

      <section className="lgoals" aria-labelledby="goals-h">
        <div className="lgoals-hd">
          <p className="leye">{words.goalsEyebrow}</p>
          <h2 id="goals-h">{words.goalsHeading}</h2>
          <p>{words.goalsIntro}</p>
        </div>
        <ul>
          {series.goals.map((goal) => (
            <li key={goal.number}>
              {goal.live ? (
                <Link className="lgoal" href={`/library/${series.slug}/${goal.slug}`} aria-label={`${words.topicWord} ${goal.number}: ${goal.name}`}>
                  <SdgSquare goal={goal} />
                  <b>{goal.name}</b>
                  <small>
                    {doneGoals.includes(goal.number) ? <><Icon name="check" />Quiz done</> : goal.videos.length > 0 ? stories(goal.videos.length) : "Explore"}
                  </small>
                </Link>
              ) : (
                <div className="lgoal soon">
                  <span className="sr-only">{words.topicWord} {goal.number}:</span>
                  <SdgSquare goal={goal} />
                  <b>{goal.name}</b>
                  <span className="lgsoon">{words.comingSoon}</span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      {playing !== null ? <SdgPlayer videos={series.fullSeries} index={playing} onIndex={setPlaying} onClose={() => setPlaying(null)} /> : null}
    </>
  );
}
