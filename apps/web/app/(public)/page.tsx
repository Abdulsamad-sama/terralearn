import type { Metadata } from "next";
import { HomePage } from "@/components/pages/home/home-page";
import { HOME_FAQ_PLACEMENT } from "@/components/pages/home/home-content";
import { getHomeContent } from "@/lib/repositories/home.repository";
import { getPublishedFaqs } from "@/lib/repositories/faq.repository";
import { constructMetadata } from "@/lib/seo";

export const revalidate = 3600;

/** The browser tab and Google title from /admin → Home, used as it is (no " | TerraLearn"). */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getHomeContent();
  return { ...constructMetadata({ description: seo.metaDescription }), title: { absolute: seo.metaTitle } };
}

/**
 * Homepage — Figma design (Dec 2026). The sections live in
 * components/pages/home/; the words, images and style choices come from
 * /admin → Home. The previous CMS-section homepage is kept in
 * app/(public)/_backup/homepage-before-figma-design-2026-12-18/.
 */
export default async function Home() {
  const content = await getHomeContent();
  const faqs = content.faq.show ? await getPublishedFaqs(HOME_FAQ_PLACEMENT, content.faq.maxItems) : [];
  return <HomePage content={content} faqs={faqs} />;
}
