"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { BookOpen, ChevronDown, ChevronRight, CircleHelp, ExternalLink, Gamepad2, Lock, Play, Share2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { SdgPlayer } from "@/components/pages/sdg/sdg-player";
import { SdgQuestionsPreview } from "@/components/pages/sdg/sdg-questions";
import { LEARN_APP_URL, SdgSquare } from "@/components/pages/sdg/sdg-visuals";
import { countLabel, type SdgGoal, type SdgQuizQuestion, type SdgSeriesWords, type SdgVideo } from "@/components/pages/sdg/sdg-content";

/** A quiz question as visitors see it: no right answers, only whether to tick several. */
export type VisitorQuestion = Pick<SdgQuizQuestion, "key" | "question" | "answers"> & { multiple: boolean };

/** One fold-out section. Left out by the page when it has nothing in it. */
function Section({ icon, title, note, open = false, children }: { icon: ReactNode; title: string; note: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="group border-t border-tl-line last:border-b">
      <summary className="tl-summary flex cursor-pointer list-none items-center gap-4 py-6 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/40">
        <span aria-hidden="true" className="text-tl-blue-text">{icon}</span>
        <span className="grid flex-1 gap-0.5">
          <span className="font-display text-2xl font-extrabold tracking-tight text-tl-ink group-hover:text-tl-blue-dark md:text-3xl">{title}</span>
          <span className="text-sm font-bold text-tl-ink-3">{note}</span>
        </span>
        <ChevronDown aria-hidden="true" className="size-6 text-tl-ink-2 transition-transform group-open:rotate-180" />
      </summary>
      <div className="pb-10">{children}</div>
    </details>
  );
}

function VideoCard({ video, onPlay }: { video: SdgVideo; onPlay: () => void }) {
  return (
    <button type="button" onClick={onPlay} className="group grid gap-3 text-left focus-visible:outline-none" aria-label={`Watch ${video.title}`}>
      <span className="relative block aspect-video overflow-hidden rounded-2xl bg-tl-blue-tint group-focus-visible:ring-4 group-focus-visible:ring-tl-blue/40">
        {video.picture ? (
          // eslint-disable-next-line @next/next/no-img-element -- pictures can come from YouTube or the CMS
          <img src={video.picture.url} alt="" className="absolute inset-0 size-full object-cover object-top" />
        ) : null}
        <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
          <span className="grid size-14 place-items-center rounded-full bg-white text-tl-blue-dark shadow-tl-card transition-transform group-hover:scale-110">
            <Play className="ml-0.5 size-5 fill-current" />
          </span>
        </span>
      </span>
      <span className="font-display text-lg leading-snug font-extrabold tracking-tight text-tl-ink group-hover:text-tl-blue-dark">{video.title}</span>
    </button>
  );
}

const pillButton =
  "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-tl-blue px-5 font-extrabold text-white hover:bg-tl-blue-text focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/40";

/** A row in a list: an activity or a link. */
function Row({ title, note, action }: { title: string; note?: string; action: ReactNode }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-4 border-t border-tl-line py-5 first:border-t-0 first:pt-1">
      <span className="grid gap-1">
        <span className="font-display text-xl font-extrabold tracking-tight text-tl-ink">{title}</span>
        {note ? <span className="max-w-2xl text-tl-ink-2">{note}</span> : null}
      </span>
      {action}
    </li>
  );
}

/**
 * SDG GOAL PAGE (/categories/<series>/<goal>) for website visitors: the
 * goal's videos to watch, then activities and quizzes behind a free sign-up
 * (they are done in the learning app), more information and related links.
 */
export function SdgGoalPage({
  seriesSlug,
  seriesName,
  backLabel,
  goal,
  questions,
  words,
  total,
}: {
  seriesSlug: string;
  seriesName: string;
  backLabel: string;
  /** Its quiz without the answers (`goal.questions` is not used here). */
  goal: Omit<SdgGoal, "questions">;
  questions: VisitorQuestion[];
  words: SdgSeriesWords;
  /** How many topics the subject has, for “Goal 6 of 17”. */
  total: number;
}) {
  const [playing, setPlaying] = useState<{ list: SdgVideo[]; index: number } | null>(null);
  const [signUpOpen, setSignUpOpen] = useState(false);
  const signUp = (
    <button type="button" onClick={() => setSignUpOpen(true)} className={pillButton}>
      <Lock aria-hidden="true" className="size-4" />
      {words.signUp.button}
    </button>
  );
  const { more } = goal;
  const hasMore = more.html.length > 0 || more.video !== null || more.links.length > 0;
  const practise = goal.activities.length > 0 || questions.length > 0;

  return (
    <div className="bg-white pb-28 font-rounded text-tl-ink">
      <nav aria-label="Breadcrumb" className="flex flex-wrap justify-center gap-2 px-6 pt-9 text-sm font-bold text-tl-ink-3">
        <Link href="/explore" className="text-tl-ink-2 hover:text-tl-blue-dark">{backLabel}</Link>
        <ChevronRight aria-hidden="true" className="size-4 self-center" />
        <Link href={`/categories/${seriesSlug}`} className="text-tl-ink-2 hover:text-tl-blue-dark">{seriesName}</Link>
        <ChevronRight aria-hidden="true" className="size-4 self-center" />
        <span aria-current="page">{words.topicWord} {goal.number}</span>
      </nav>

      <header className="mx-auto mt-10 flex max-w-5xl flex-col gap-6 px-6 sm:flex-row sm:items-center md:gap-10">
        <SdgSquare goal={goal} size="large" className="w-28 shrink-0 md:w-40" />
        <div className="min-w-0">
          <p className="text-tl-eyebrow text-tl-ink-2">{words.topicWord} {goal.number} of {total}</p>
          <h1 className="mt-3 font-display text-5xl leading-none font-extrabold tracking-tight md:text-6xl">{goal.name}</h1>
          {goal.description ? <p className="mt-4 max-w-2xl text-xl leading-relaxed font-semibold text-tl-ink-2">{goal.description}</p> : null}
        </div>
      </header>

      <div className="mx-auto mt-14 max-w-5xl px-6">
        {goal.videos.length > 0 ? (
          <Section icon={<Play className="size-6 fill-current" />} title={words.sections.watch} note={countLabel(goal.videos.length, "story", "stories")} open>
            <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {goal.videos.map((video, index) => (
                <VideoCard key={video.key} video={video} onPlay={() => setPlaying({ list: goal.videos, index })} />
              ))}
            </div>
            {practise ? (
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-tl-line pt-6">
                <p className="font-bold text-tl-ink">{words.signUp.nudge}</p>
                {signUp}
              </div>
            ) : null}
          </Section>
        ) : null}

        {goal.activities.length > 0 ? (
          <Section icon={<Gamepad2 className="size-6" />} title={words.sections.activities} note={countLabel(goal.activities.length, "activity", "activities")}>
            <ul>{goal.activities.map((activity) => <Row key={activity.key} title={activity.title} note={activity.description} action={signUp} />)}</ul>
          </Section>
        ) : null}

        {questions.length > 0 ? (
          <Section icon={<CircleHelp className="size-6" />} title={words.sections.quizzes} note={countLabel(questions.length, "question", "questions")}>
            <SdgQuestionsPreview questions={questions} checkLabel="Check my answers" onCheck={() => setSignUpOpen(true)} />
          </Section>
        ) : null}

        {hasMore ? (
          <Section icon={<BookOpen className="size-6" />} title={words.sections.more} note="Read more about this goal">
            <div className="grid gap-8">
              {more.html ? (
                <div className="prose prose-lg max-w-3xl text-tl-ink-2 prose-headings:font-display prose-headings:text-tl-ink prose-a:text-tl-blue-text" dangerouslySetInnerHTML={{ __html: more.html }} />
              ) : null}
              {more.video ? (
                <div className="max-w-xl">
                  <VideoCard video={more.video} onPlay={() => more.video && setPlaying({ list: [more.video], index: 0 })} />
                </div>
              ) : null}
              {more.links.length > 0 ? (
                <ul>
                  {more.links.map((link) => (
                    <Row
                      key={link.key}
                      title={link.title}
                      note={link.description}
                      action={
                        <a href={link.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-extrabold text-tl-blue-text hover:text-tl-blue-dark">
                          Open<ExternalLink aria-hidden="true" className="size-4" />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      }
                    />
                  ))}
                </ul>
              ) : null}
            </div>
          </Section>
        ) : null}

        {goal.related.length > 0 ? (
          <Section icon={<Share2 className="size-6" />} title={words.sections.related} note={countLabel(goal.related.length, "thing", "things") + " to watch next"}>
            <ul>
              {goal.related.map((link) => (
                <Row
                  key={link.key}
                  title={link.title}
                  note={link.description}
                  action={
                    <a href={link.url} className="inline-flex min-h-11 items-center gap-1.5 font-extrabold text-tl-blue-text hover:text-tl-blue-dark">
                      Watch<ChevronRight aria-hidden="true" className="size-4" />
                    </a>
                  }
                />
              ))}
            </ul>
          </Section>
        ) : null}
      </div>

      <SdgPlayer
        videos={playing?.list ?? []}
        index={playing?.index ?? null}
        onIndexChange={(index) => setPlaying((current) => (current ? { ...current, index } : null))}
        onClose={() => setPlaying(null)}
      />

      <Dialog open={signUpOpen} onOpenChange={setSignUpOpen}>
        <DialogContent className="gap-4 bg-white p-7 text-center sm:max-w-md">
          <DialogTitle className="font-display text-3xl font-extrabold tracking-tight text-tl-ink">{words.signUp.title}</DialogTitle>
          <DialogDescription className="text-base leading-relaxed font-semibold text-tl-ink-2">{words.signUp.text}</DialogDescription>
          <a href={`${LEARN_APP_URL}/sign-up`} className={`${pillButton} justify-center`}>{words.signUp.button}</a>
          <a href={`${LEARN_APP_URL}/log-in`} className="min-h-11 content-center font-extrabold text-tl-blue-text hover:text-tl-blue-dark">{words.signUp.logIn}</a>
        </DialogContent>
      </Dialog>
    </div>
  );
}
