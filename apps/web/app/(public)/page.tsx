import { HomePage } from "@/components/pages/home/home-page";
import { homeFaq } from "@/components/pages/home/home-content";
import { getPublishedFaqs } from "@/lib/repositories/faq.repository";

export const revalidate = 3600;

/**
 * Homepage — Figma design (Dec 2026). The sections live in
 * components/pages/home/. The previous CMS-section homepage is kept in
 * app/(public)/_backup/homepage-before-figma-design-2026-12-18/.
 */
export default async function Home() {
  const faqs = await getPublishedFaqs(homeFaq.placement, homeFaq.maxItems);
  return <HomePage faqs={faqs} />;
}
