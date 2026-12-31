import Link from "next/link";
import type { LearnerPage } from "@/lib/learner/load";
import { firstName } from "@/lib/learner/load";
import { DEFAULT_WORDS } from "@/lib/learner/words";
import { ChallengeCard } from "./challenge-card";
import { ChangePictureButton, ContinueButton, ContinueThumb, EpisodeCard } from "./episode-card";
import { BadgeGrid, StatGrid } from "./journey";
import { Icon } from "./learner-icons";
import { characterSrc } from "./picture";
import { LearnerShell, LibraryUnavailable, SectionHead } from "./learner-shell";
import { SubjectCard } from "./subject-card";

const CONTINUE_LABEL = { resume: "Continue watching", next: "Watch the next story", start: "Start watching" } as const;

/** A child's Home: hello, carry on, the challenge, the library, picks, their journey, badges and favourites. */
export function LearnerHomePage({ page }: { page: LearnerPage }) {
  const { account, picture, feed, view } = page;
  const words = feed?.content ?? DEFAULT_WORDS;
  const h = words.headings;
  const streak = view?.stats.streak ?? 0;

  return (
    <LearnerShell name={account.name} picture={picture}>
      <section className="lhero" aria-labelledby="hi">
        <div>
          <h1 id="hi">Hi, {firstName(account.name)}!</h1>
          <p>{words.greeting.line}</p>
          {streak > 0 ? (
            <span className="lstreak"><Icon name="flame" />{streak} {streak === 1 ? "day" : "days"} in a row</span>
          ) : null}
        </div>
        <div className="lme-pic">
          <div className="lme-pic-img">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {picture.kind === "photo" ? <img className="photo" src={picture.src} alt="Your picture" /> : <img className="char" src={characterSrc(picture.character)} alt="" />}
          </div>
          <ChangePictureButton />
        </div>
      </section>

      {view?.continueWith ? (
        <section className="lcont" aria-labelledby="cont-h">
          <ContinueThumb episode={view.continueWith.episode} />
          <div>
            <p className="lk">{h.continueLabel} · {view.continueWith.episode.subjectName}</p>
            <h3 id="cont-h">{view.continueWith.episode.title}</h3>
            <div className="lprog" role="progressbar" aria-label={`${view.continueWith.watched} of ${view.continueWith.total} stories watched`} aria-valuemin={0} aria-valuemax={view.continueWith.total} aria-valuenow={view.continueWith.watched}>
              <i style={{ width: `${view.continueWith.total ? (view.continueWith.watched / view.continueWith.total) * 100 : 0}%` }} />
            </div>
            <p>{view.continueWith.watched} of {view.continueWith.total} stories watched</p>
            <div className="lrow">
              <ContinueButton episode={view.continueWith.episode} label={CONTINUE_LABEL[view.continueWith.mode]} />
              <Link href={`/library/${view.continueWith.episode.subjectSlug}`}>See all stories</Link>
            </div>
          </div>
        </section>
      ) : null}

      {words.challenge.show ? (
        <section aria-label={words.challenge.label}>
          <ChallengeCard words={words.challenge} done={view?.challengeDone ?? false} />
        </section>
      ) : null}

      <section aria-labelledby="lib-h">
        <SectionHead id="lib-h" title={h.library} intro={h.libraryIntro}>
          {feed && feed.subjects.length > 4 ? <Link href="/library">View all <Icon name="arrow" /></Link> : null}
        </SectionHead>
        {feed ? (
          <div className="lgrid">{feed.subjects.slice(0, 4).map((s) => <SubjectCard key={s.slug} subject={s} />)}</div>
        ) : (
          <LibraryUnavailable />
        )}
      </section>

      {view && view.recommended.length > 0 ? (
        <section aria-labelledby="rec-h">
          <SectionHead id="rec-h" title={h.recommended} />
          <div className="leps">{view.recommended.map((e) => <EpisodeCard key={e.id} episode={e} />)}</div>
        </section>
      ) : null}

      <section>
        <SectionHead title={h.journey}>
          <Link href="/progress">See my progress <Icon name="arrow" /></Link>
        </SectionHead>
        <StatGrid stats={view?.stats ?? { watched: 0, streak: 0, days: 0, badges: 0 }} />
      </section>

      <div className="ltwo">
        <section>
          <SectionHead title={h.badges} />
          {view ? <BadgeGrid badges={view.badges.filter((b) => b.earned).slice(0, 4)} empty="Watch your first story to earn a badge." /> : null}
        </section>
        <section>
          <SectionHead title={h.favourites} />
          {view && view.favourites.length > 0 ? (
            <div className="leps small">{view.favourites.slice(0, 4).map((e) => <EpisodeCard key={e.id} episode={e} />)}</div>
          ) : (
            <p className="lempty"><Icon name="heart" />{h.favouritesEmpty}</p>
          )}
        </section>
      </div>
    </LearnerShell>
  );
}
