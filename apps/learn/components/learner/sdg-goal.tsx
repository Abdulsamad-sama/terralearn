"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { submitSdgQuiz, type QuizResult } from "@/lib/actions/sdg-quiz";
import type { QuizForChild, SdgGoal, SdgSeries, SdgVideo } from "@/lib/learner/sdg";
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

/** One quiz: a question at a time is too slow for a class, so all questions show; Check marks them on the server. */
function Quiz({ seriesSlug, goalSlug, quiz, best, number }: { seriesSlug: string; goalSlug: string; quiz: QuizForChild; best: Best; number: number }) {
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState<number[]>(() => quiz.questions.map(() => -1));
  const [result, setResult] = useState<QuizResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [bestNow, setBestNow] = useState(best);
  const router = useRouter();
  const allAnswered = answers.every((answer) => answer >= 0);

  const check = async () => {
    setBusy(true);
    setError("");
    const response = await submitSdgQuiz({ seriesSlug, goalSlug, quizKey: quiz.key, answers });
    setBusy(false);
    if (!response.ok) return setError(response.message);
    setResult(response.data);
    setBestNow({ best: response.data.best, total: response.data.total });
    // Updates “quizzes done” at the top and on the series page.
    router.refresh();
  };
  const again = () => {
    setAnswers(quiz.questions.map(() => -1));
    setResult(null);
  };

  return (
    <li className="lquiz">
      <div className="lline">
        <span className="lquiz-n" aria-hidden="true">{number}</span>
        <span className="lline-t">
          <b>{quiz.title}</b>
          <small>{count(quiz.questions.length, "question", "questions")}{bestNow ? ` · Best: ${bestNow.best} of ${bestNow.total}` : ""}</small>
        </span>
        <button type="button" className={`btn ${open ? "sec" : "pri"}`} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "Close" : bestNow ? "Try again" : "Start quiz"}
        </button>
      </div>
      {open ? (
        <div className="lquiz-body">
          {quiz.questions.map((question, qi) => {
            const marked = result?.questions[qi];
            return (
              <fieldset key={question.key} className="lq" disabled={result !== null}>
                <legend><span>{qi + 1}.</span> {question.question}</legend>
                <div className="lq-opts">
                  {question.answers.map((answer, ai) => {
                    const state = marked ? (ai === marked.rightAnswer ? "right" : ai === answers[qi] ? "wrong" : "") : "";
                    return (
                      <label key={answer} className={`lopt ${state}`}>
                        <input
                          type="radio"
                          name={`${quiz.key}-${question.key}`}
                          checked={answers[qi] === ai}
                          onChange={() => setAnswers((list) => list.map((value, index) => (index === qi ? ai : value)))}
                        />
                        <span>{answer}</span>
                        {state === "right" ? <Icon name="check" /> : null}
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
      ) : null}
    </li>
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
  quizzes,
  bestScores,
}: {
  series: SdgSeries;
  goal: SdgGoal;
  quizzes: QuizForChild[];
  bestScores: Record<string, { best: number; total: number }>;
}) {
  const [playing, setPlaying] = useState<{ list: SdgVideo[]; index: number } | null>(null);
  const { sections } = series.words;
  const { more } = goal;
  const hasMore = more.html.length > 0 || more.video !== null || more.links.length > 0;
  const done = quizzes.filter((quiz) => bestScores[`${goal.slug}:${quiz.key}`]).length;

  return (
    <>
      <header className="lghd">
        <SdgSquare goal={goal} large />
        <div>
          <p className="leye">{series.words.topicWord} {goal.number} of {series.goals.length}</p>
          <h1>{goal.name}</h1>
          {goal.description ? <p>{goal.description}</p> : null}
          {quizzes.length > 0 ? <p className="lcount">{done} of {quizzes.length} quizzes done</p> : null}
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

        {quizzes.length > 0 ? (
          <Section icon={<Icon name="star" />} title={sections.quizzes} note={count(quizzes.length, "quiz", "quizzes")}>
            <ul className="lrows">
              {quizzes.map((quiz, index) => (
                <Quiz key={quiz.key} seriesSlug={series.slug} goalSlug={goal.slug} quiz={quiz} best={bestScores[`${goal.slug}:${quiz.key}`]} number={index + 1} />
              ))}
            </ul>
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
