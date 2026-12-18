import type { Metadata } from "next";
import { SchoolsPage } from "@/components/pages/schools/schools-page";
import { getSchoolsContent } from "@/lib/repositories/schools.repository";
import { constructMetadata } from "@/lib/seo";
import { env } from "@/lib/env";

export const revalidate = 3600;

/**
 * Schools & Organisations — design of Dec 2026. The words come from
 * /admin → Schools & Organisations; the sections live in
 * components/pages/schools/. The page it replaced (built from the
 * "partners" entry in /admin → Pages, since deleted) is kept in
 * app/(public)/_backup/partners-before-schools-design-2026-12-18/.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSchoolsContent();
  return {
    ...constructMetadata({ description: seo.metaDescription }),
    // Plain title: the site layout adds " | TerraLearn" itself.
    title: seo.metaTitle,
    alternates: { canonical: new URL("/partners", env.NEXT_PUBLIC_SERVER_URL).toString() },
  };
}

export default async function Partners() {
  const content = await getSchoolsContent();
  return <SchoolsPage content={content} />;
}
