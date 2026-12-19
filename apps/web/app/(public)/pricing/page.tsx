import type { Metadata } from "next";
import { PricingPage } from "@/components/pages/pricing/pricing-page";
import { getPricingContent } from "@/lib/repositories/pricing.repository";
import { constructMetadata } from "@/lib/seo";
import { env } from "@/lib/env";

export const revalidate = 3600;

/**
 * Pricing — design of Dec 2026. The words come from /admin → Pricing page;
 * the sections live in components/pages/pricing/. A new page: nothing was
 * replaced.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getPricingContent();
  return {
    ...constructMetadata({ description: seo.metaDescription }),
    // Plain title: the site layout adds " | TerraLearn" itself.
    title: seo.metaTitle,
    alternates: { canonical: new URL("/pricing", env.NEXT_PUBLIC_SERVER_URL).toString() },
  };
}

export default async function Pricing() {
  const content = await getPricingContent();
  return <PricingPage content={content} />;
}
