import type { Metadata } from "next";
import { LibraryPage } from "@/components/pages/library/library-page";
import { getLibraryContent, getLibrarySubjects } from "@/lib/repositories/library.repository";
import { constructMetadata } from "@/lib/seo";
import { env } from "@/lib/env";

export const revalidate = 3600;

/**
 * Learning Library — design of Dec 2026: one box per subject, with search
 * and Subject and Class filters. The words come from /admin → Learning
 * Library page and the subjects from /admin → Categories. The old Explore
 * page is in app/(public)/_backup/explore-before-library-design-2026-12-21/.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getLibraryContent();
  return {
    ...constructMetadata({ description: seo.metaDescription }),
    // Plain title: the site layout adds " | TerraLearn" itself.
    title: seo.metaTitle,
    alternates: { canonical: new URL("/explore", env.NEXT_PUBLIC_SERVER_URL).toString() },
  };
}

export default async function Explore() {
  const [content, subjects] = await Promise.all([getLibraryContent(), getLibrarySubjects()]);
  return <LibraryPage content={content} subjects={subjects} />;
}
