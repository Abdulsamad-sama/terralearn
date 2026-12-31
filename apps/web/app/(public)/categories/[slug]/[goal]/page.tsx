import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SdgGoalPage } from "@/components/pages/sdg/sdg-goal-page";
import { getLibraryContent } from "@/lib/repositories/library.repository";
import { getSdgSeries, getSdgSeriesList } from "@/lib/repositories/sdg.repository";
import { constructMetadata } from "@/lib/seo";
import { env } from "@/lib/env";

interface GoalRouteProps {
  params: Promise<{ slug: string; goal: string }>;
}

export const revalidate = 3600;

/**
 * One topic of a subject with the Topics layout (a goal of the SDG Series):
 * its videos, activities, quizzes, more information and related links,
 * from /admin → Categories → the subject → Topics. Topics with nothing in
 * them yet (“Coming soon”) have no page.
 */
async function findGoal(slug: string, goalSlug: string) {
  const series = await getSdgSeries(slug);
  const goal = series?.goals.find((entry) => entry.slug === goalSlug && entry.live);
  return series && goal ? { series, goal } : null;
}

export async function generateMetadata({ params }: GoalRouteProps): Promise<Metadata> {
  const { slug, goal } = await params;
  const found = await findGoal(slug, goal);
  if (!found) return { title: "Topic not found" };
  return {
    ...constructMetadata({ description: found.goal.description || `${found.series.words.topicWord} ${found.goal.number}: ${found.goal.name}, in ${found.series.name} on TerraLearn.` }),
    title: `${found.series.words.topicWord} ${found.goal.number}: ${found.goal.name}`,
    alternates: { canonical: new URL(`/categories/${slug}/${found.goal.slug}`, env.NEXT_PUBLIC_SERVER_URL).toString() },
  };
}

export async function generateStaticParams() {
  const list = await getSdgSeriesList();
  return list.flatMap((series) => series.goals.filter((goal) => goal.live).map((goal) => ({ slug: series.slug, goal: goal.slug })));
}

export default async function GoalRoute({ params }: GoalRouteProps) {
  const { slug, goal } = await params;
  const [content, found] = await Promise.all([getLibraryContent(), findGoal(slug, goal)]);
  if (!found) notFound();
  // The right answers stay on the server: visitors sign up to have them marked.
  const { questions, ...goalWithoutQuiz } = found.goal;
  const visitorQuestions = questions.map(({ key, question: text, answers, correct }) => ({ key, question: text, answers, multiple: correct.length > 1 }));
  return (
    <SdgGoalPage
      seriesSlug={found.series.slug}
      seriesName={found.series.name}
      backLabel={content.subjectPage.backLabel}
      goal={goalWithoutQuiz}
      questions={visitorQuestions}
      words={found.series.words}
      total={found.series.goals.length}
    />
  );
}
