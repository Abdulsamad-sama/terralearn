import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EpisodeCard } from "@/components/learner/episode-card";
import { BadgeGrid, StatGrid } from "@/components/learner/journey";
import { Icon } from "@/components/learner/learner-icons";
import { LearnerShell, LibraryUnavailable, SectionHead } from "@/components/learner/learner-shell";
import { loadLearnerPage } from "@/lib/learner/load";

export const metadata: Metadata = { title: "My Progress" };

async function Progress() {
  const { account, picture, feed, view } = await loadLearnerPage();
  return (
    <LearnerShell name={account.name} picture={picture}>
      <section className="lpagehd">
        <h1>My Progress</h1>
        <p>{feed?.content.headings.progressIntro ?? "Everything you’ve watched and earned on TerraLearn."}</p>
      </section>
      {view ? (
        <>
          <StatGrid stats={view.stats} />
          <div className="ltwo">
            <section>
              <SectionHead title="My subjects" />
              <ul className="lsubprog">
                {view.subjects.map(({ subject, watched, total }) => (
                  <li key={subject.slug} className={total === 0 ? "lsp off" : "lsp"}>
                    <span className={`lic c-${subject.colour}`}><Icon name={subject.icon} /></span>
                    <div>
                      {total > 0 ? <Link href={`/library/${subject.slug}`}><b>{subject.name}</b></Link> : <b>{subject.name}</b>}
                      <div className="lprog"><i style={{ width: `${total ? (watched / total) * 100 : 0}%` }} /></div>
                    </div>
                    <em>{total > 0 ? `${watched} of ${total}` : "Coming soon"}</em>
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <SectionHead title="Recently watched" />
              {view.recent.length > 0 ? (
                <div className="leps small">{view.recent.slice(0, 4).map(({ episode }) => <EpisodeCard key={episode.id} episode={episode} />)}</div>
              ) : (
                <p className="lempty"><Icon name="play" />Stories you watch will show up here.</p>
              )}
            </section>
          </div>
          <section>
            <SectionHead title="All my badges" intro={`${view.stats.badges} of ${view.badges.length} earned`} />
            <BadgeGrid badges={view.badges} />
          </section>
        </>
      ) : (
        <LibraryUnavailable />
      )}
    </LearnerShell>
  );
}

export default function ProgressPage() {
  return (
    <Suspense fallback={null}>
      <Progress />
    </Suspense>
  );
}
