import type { Metadata } from "next";
import { AboutPage } from "@/components/pages/about/about-page";
import { getAboutContent } from "@/lib/repositories/about.repository";
import { constructMetadata } from "@/lib/seo";

export const revalidate = 3600;

/**
 * About Us — approved design (Dec 2026). The words come from
 * /admin → About Us; the sections live in components/pages/about/.
 * The older "about" entry in /admin → Pages is kept as a backup and is
 * no longer shown.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getAboutContent();
  return {
    ...constructMetadata({ description: seo.metaDescription }),
    // Plain title: the site layout adds " | TerraLearn" itself.
    title: seo.metaTitle,
  };
}

export default async function About() {
  const content = await getAboutContent();
  return <AboutPage content={content} />;
}
