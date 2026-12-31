import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EpisodeCard } from "@/components/learner/episode-card";
import { Icon } from "@/components/learner/learner-icons";
import { LearnerShell, LibraryUnavailable } from "@/components/learner/learner-shell";
import { classTags } from "@/components/learner/subject-card";
import { loadLearnerPage } from "@/lib/learner/load";

export const metadata: Metadata = { title: "Learning Library" };

async function Subject({ params }: { params: Promise<{ slug: string }> }) {
  const [{ slug }, page] = await Promise.all([params, loadLearnerPage()]);
  const subject = page.feed?.subjects.find((s) => s.slug === slug);
  if (page.feed && !subject) notFound();
  const episodes = page.view?.episodesBySubject.get(slug) ?? [];
  const watched = episodes.filter((e) => e.watched).length;

  return (
    <LearnerShell name={page.account.name} picture={page.picture}>
      <Link className="lback" href="/library"><Icon name="back" />All subjects</Link>
      {subject ? (
        <>
          <section className="lpagehd">
            <h1>{subject.name}</h1>
            <p>{subject.description}</p>
            <div className="ltags">{classTags(subject.classes).map((t) => <span key={t}>{t}</span>)}</div>
            {episodes.length > 0 ? <p className="lcount">{watched} of {episodes.length} stories watched</p> : null}
          </section>
          {episodes.length > 0 ? (
            <div className="leps">{episodes.map((e) => <EpisodeCard key={e.id} episode={e} />)}</div>
          ) : (
            <p className="lempty"><Icon name="clock" />Stories for {subject.name} are coming soon.</p>
          )}
        </>
      ) : (
        <LibraryUnavailable />
      )}
    </LearnerShell>
  );
}

export default function SubjectPage({ params }: PageProps<"/library/[slug]">) {
  return (
    <Suspense fallback={null}>
      <Subject params={params} />
    </Suspense>
  );
}
