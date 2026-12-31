"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { submitSdgQuiz, type QuizResult } from "@/lib/actions/sdg-quiz";
import type { QuestionForChild, SdgGoal, SdgSeries, SdgVideo } from "@/lib/learner/sdg";
import { Icon } from "./learner-icons";
import { SdgPlayer } from "./sdg-player";
import { SdgSquare } from "./sdg-visuals";

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** A fold-out section. The page leaves it out when it has nothing in it. */
function Section({ icon, title, note, open = false, children }: { icon: ReactNode; title: string; note: string; open?: boolean; children: ReactNode }) {
  return (
    <details className="lpn" open={open}>
      <summary>
        <span className="lpn-ic" aria-hidden="true">{icon}</span>
        <span className="lpn-t"><b>{title}</b><small>{note}</small></span>
        <Icon name="chevron" />
      </summary>
      <div className="lpn-body">{children}</div>
    </details>
  );
}

function VideoCard({ video, onPlay }: { video: SdgVideo; onPlay: () => void }) {
  return (
    <button type="button" className="lvid" onClick={onPlay} aria-label={`Watch ${video.title}`}>
      <span className="lvid-th">
        {video.picture ? <img src={video.picture.url} alt="" /> : null}
        <span className="lvid-pl" aria-hidden="true"><Icon name="play" /></span>
      </span>
      <b>{video.title}</b>
    </button>
  );
}

type Best = { best: number; total: number } | undefined;
const LETTERS = "ABCDEFGH";

/**
 * The topic's quiz: every question one under another (quicker for a class
 * than one at a time). “Check my answers” marks them on the server, shows
 * the right options and each explanation, and saves the best score.
 */
function Quiz({ seriesSlug, goalSlug, questions }: { seriesSlug: string; goalSlug: string; questions: QuestionForChild[] }) {
  const empty = () => questions.map((): number[] => []);
  const [answers, setAnswers] = useState<number[][]>(empty);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const allAnswered = answers.every((picked) => picked.length > 0);

  const pick = (qi: number, ai: number, multiple: boolean) =>
    setAnswers((list) =>
      list.map((picked, index) => {
        if (index !== qi) return picked;
        if (!multiple) return [ai];
        return picked.includes(ai) ? picked.filter((entry) => entry !== ai) : [...picked, ai].sort((x, y) => x - y);
      }),
    );
  const check = async () => {
    setBusy(true);
    setError("");
    const response = await submitSdgQuiz({ seriesSlug, goalSlug, answers });
    setBusy(false);
    if (!response.ok) return setError(response.message);
    setResult(response.data);
    // Updates the best score here and “Quiz done” on the series page.
    router.refresh();
  };
  const again = () => {
    setAnswers(empty());
    setResult(null);
  };

  return (
    <div className="lqz">
      {questions.map((question, qi) => {
        const marked = result?.questions[qi];
        return (
          <fieldset key={question.key} className="lq" disabled={result !== null}>
            <legend>
              <span className="lq-n">Question {qi + 1}</span>
              <span className="lq-q">{question.question}</span>
              {question.multiple ? <span className="lq-hint">Tick all that apply.</span> : null}
            </legend>
            <div className="lq-opts">
              {question.answers.map((answer, ai) => {
                const picked = (answers[qi] ?? []).includes(ai);
                const right = marked?.rightAnswers.includes(ai) === true;
                const state = marked ? (right ? "right" : picked ? "wrong" : "") : "";
                return (
                  <label key={ai} className={`lopt ${state}`}>
                    <input
                      type={question.multiple ? "checkbox" : "radio"}
                      name={`${goalSlug}-${question.key}`}
                      checked={picked}
                      onChange={() => pick(qi, ai, question.multiple)}
                    />
                    <span className={`lopt-box${question.multiple ? " sq" : ""}`} aria-hidden="true">
                      {state === "wrong" ? <Icon name="close" /> : picked || state === "right" ? <Icon name="check" /> : null}
                    </span>
                    <span className="lopt-t">{LETTERS[ai]}. {answer}</span>
                    {state === "right" ? <span className="lopt-mark">{picked ? "Your answer, right" : "Right answer"}</span> : null}
                    {state === "wrong" ? <span className="lopt-mark">Your answer</span> : null}
                  </label>
                );
              })}
            </div>
            {marked ? (
              <p className={`lq-fb ${marked.correct ? "good" : "bad"}`} role="status">
                {marked.correct ? "Correct!" : "Not quite."} {marked.why}
              </p>
            ) : null}
          </fieldset>
        );
      })}
      <div className="lquiz-foot">
        {result ? (
          <>
            <p className="lscore" role="status"><Icon name="star" />You got {result.score} of {result.total}{result.score === result.total ? ". Brilliant!" : "."}</p>
            <button type="button" className="btn sec" onClick={again}>Try again</button>
          </>
        ) : (
          <>
            <button type="button" className="btn pri" disabled={!allAnswered || busy} onClick={check}>{busy ? "Checking…" : "Check my answers"}</button>
            {!allAnswered ? <p className="lnote">Answer every question to check.</p> : null}
          </>
        )}
        {error ? <p className="err" role="alert">{error}</p> : null}
      </div>
    </div>
  );
}

function LinkRow({ title, note, url, label, external }: { title: string; note: string; url: string; label: string; external: boolean }) {
  return (
    <li className="lline">
      <span className="lline-t"><b>{title}</b>{note ? <small>{note}</small> : null}</span>
      <a className="btn sec" href={url} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {label}<Icon name="arrow" />{external ? <span className="sr-only">(opens in a new tab)</span> : null}
      </a>
    </li>
  );
}

/** A goal of the SDG Series for a signed-in child: watch, activities, quizzes, more and related. Empty sections are left out. */
export function SdgGoalView({
  series,
  goal,
  questions,
  best,
}: {
  series: SdgSeries;
  goal: SdgGoal;
  questions: QuestionForChild[];
  /** The child's best score on this topic's quiz, if they have done it. */
  best: Best;
}) {
  const [playing, setPlaying] = useState<{ list: SdgVideo[]; index: number } | null>(null);
  const { sections } = series.words;
  const { more } = goal;
  const hasMore = more.html.length > 0 || more.video !== null || more.links.length > 0;

  return (
    <>
      <header className="lghd">
        <SdgSquare goal={goal} large />
        <div>
          <p className="leye">{series.words.topicWord} {goal.number} of {series.goals.length}</p>
          <h1>{goal.name}</h1>
          {goal.description ? <p>{goal.description}</p> : null}
          {best ? <p className="lcount">Quiz done · best {best.best} of {best.total}</p> : null}
        </div>
      </header>

      <div className="lpanels">
        {goal.videos.length > 0 ? (
          <Section icon={<Icon name="play" />} title={sections.watch} note={count(goal.videos.length, "story", "stories")} open>
            <div className="lvids">
              {goal.videos.map((video, index) => <VideoCard key={video.key} video={video} onPlay={() => setPlaying({ list: goal.videos, index })} />)}
            </div>
          </Section>
        ) : null}

        {goal.activities.length > 0 ? (
          <Section icon={<Icon name="compass" />} title={sections.activities} note={count(goal.activities.length, "activity", "activities")}>
            <ul className="lrows">
              {goal.activities.map((activity) => <LinkRow key={activity.key} title={activity.title} note={activity.description} url={activity.url} label="Play" external />)}
            </ul>
          </Section>
        ) : null}

        {questions.length > 0 ? (
          <Section
            icon={<Icon name="star" />}
            title={sections.quizzes}
            note={`${count(questions.length, "question", "questions")}${best ? ` · Best: ${best.best} of ${best.total}` : ""}`}
          >
            <Quiz seriesSlug={series.slug} goalSlug={goal.slug} questions={questions} />
          </Section>
        ) : null}

        {hasMore ? (
          <Section icon={<Icon name="book" />} title={sections.more} note="Read more about this goal">
            {more.html ? <div className="lprose" dangerouslySetInnerHTML={{ __html: more.html }} /> : null}
            {more.video ? (
              <div className="lvids one">
                <VideoCard video={more.video} onPlay={() => more.video && setPlaying({ list: [more.video], index: 0 })} />
              </div>
            ) : null}
            {more.links.length > 0 ? (
              <ul className="lrows">
                {more.links.map((link) => <LinkRow key={link.key} title={link.title} note={link.description} url={link.url} label="Open" external />)}
              </ul>
            ) : null}
          </Section>
        ) : null}

        {goal.related.length > 0 ? (
          <Section icon={<Icon name="books" />} title={sections.related} note={`${count(goal.related.length, "thing", "things")} to watch next`}>
            <ul className="lrows">
              {goal.related.map((link) => <LinkRow key={link.key} title={link.title} note={link.description} url={link.url} label="Watch" external={false} />)}
            </ul>
          </Section>
        ) : null}
      </div>

      {playing ? (
        <SdgPlayer
          videos={playing.list}
          index={playing.index}
          onIndex={(index) => setPlaying((current) => (current ? { ...current, index } : null))}
          onClose={() => setPlaying(null)}
        />
      ) : null}
    </>
  );
}
