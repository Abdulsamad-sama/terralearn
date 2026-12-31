import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Icon } from "@/components/learner/learner-icons";
import { LearnerShell } from "@/components/learner/learner-shell";
import { SdgGoalView } from "@/components/learner/sdg-goal";
import { loadLearnerPage } from "@/lib/learner/load";
import { quizKey, withoutAnswers } from "@/lib/learner/sdg";
import { loadSdgSeries } from "@/lib/learner/sdg-load";

export const metadata: Metadata = { title: "SDG Series" };

/** One goal of the SDG Series, from the website's /admin → SDG goals. Goals still “Coming soon” have no page. */
async function Goal({ params }: { params: Promise<{ slug: string; goal: string }> }) {
  const [{ slug, goal: goalSlug }, page] = await Promise.all([params, loadLearnerPage()]);
  const sdg = await loadSdgSeries(slug, page.account.actor);
  const goal = sdg?.series.goals.find((entry) => entry.slug === goalSlug && entry.live);
  if (!sdg || !goal) notFound();
  return (
    <LearnerShell name={page.account.name} picture={page.picture}>
      <Link className="lback" href={`/library/${slug}`}><Icon name="back" />{sdg.series.name}</Link>
      <SdgGoalView series={sdg.series} goal={goal} questions={goal.questions.map(withoutAnswers)} best={sdg.scores[quizKey(goal.slug)]} />
    </LearnerShell>
  );
}

export default function GoalPage({ params }: PageProps<"/library/[slug]/[goal]">) {
  return (
    <Suspense fallback={null}>
      <Goal params={params} />
    </Suspense>
  );
}
