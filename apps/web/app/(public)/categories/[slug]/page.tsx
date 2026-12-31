import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SubjectPage } from "@/components/pages/library/subject-page";
import { SdgSeriesPage } from "@/components/pages/sdg/sdg-series-page";
import { getSdgSeries } from "@/lib/repositories/sdg.repository";
import { getLibraryContent, getLibrarySubject, getLibrarySubjects } from "@/lib/repositories/library.repository";
import { constructMetadata } from "@/lib/seo";
import { env } from "@/lib/env";

interface SubjectRouteProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 3600;

/**
 * A Learning Library subject and its episodes — design of Dec 2026. The
 * subject comes from /admin → Categories, its episodes from Videos, and the
 * other words from /admin → Learning Library page. The old category page is
 * in app/(public)/_backup/explore-before-library-design-2026-12-21/.
 */
export async function generateMetadata({ params }: SubjectRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const found = await getLibrarySubject(slug);
  if (!found) return { title: "Subject not found" };
  const { subject } = found;
  return {
    ...constructMetadata({ description: subject.description || `Watch ${subject.name} on TerraLearn.` }),
    title: subject.name,
    alternates: { canonical: new URL(`/categories/${subject.slug}`, env.NEXT_PUBLIC_SERVER_URL).toString() },
  };
}

export async function generateStaticParams() {
  const subjects = await getLibrarySubjects();
  return subjects.map((subject) => ({ slug: subject.slug }));
}

export default async function SubjectRoute({ params }: SubjectRouteProps) {
  const { slug } = await params;
  const [content, found, series] = await Promise.all([getLibraryContent(), getLibrarySubject(slug), getSdgSeries(slug)]);
  if (!found) notFound();
  // The SDG Series (Categories → “Page layout: Goals series”) has its own page.
  if (series) return <SdgSeriesPage series={series} backLabel={content.subjectPage.backLabel} />;
  return <SubjectPage subject={found.subject} episodes={found.episodes} content={content} />;
}
