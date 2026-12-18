import type { Metadata } from "next";
import { FaqsPage } from "@/components/pages/faqs/faqs-page";
import { getFaqsContent } from "@/lib/repositories/faqs.repository";
import { constructMetadata } from "@/lib/seo";
import { env } from "@/lib/env";

export const revalidate = 3600;

/**
 * FAQs — design of Dec 2026. The words come from /admin → FAQs page; the
 * sections live in components/pages/faqs/. A new page: nothing was
 * replaced (the homepage keeps its own FAQ section).
 */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getFaqsContent();
  return {
    ...constructMetadata({ description: seo.metaDescription }),
    // Plain title: the site layout adds " | TerraLearn" itself.
    title: seo.metaTitle,
    alternates: { canonical: new URL("/faqs", env.NEXT_PUBLIC_SERVER_URL).toString() },
  };
}

export default async function Faqs() {
  const content = await getFaqsContent();
  return <FaqsPage content={content} />;
}
