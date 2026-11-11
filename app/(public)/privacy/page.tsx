import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { constructMetadata } from "@/lib/seo";
import { PageSectionRenderer } from "@/components/blocks/page-section-renderer";
import { env } from "@/lib/env";
import { getPublishedPageBySlug } from "@/lib/repositories/payload-page.repository";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("privacy");
  if (!page) notFound();
  const title = page.seo?.metaTitle || page.title;
  const description = page.seo?.metaDescription || undefined;
  const shareImage = page.seo?.shareImage;
  const image = typeof shareImage === "object" && shareImage !== null ? shareImage.url ?? undefined : undefined;
  return { ...constructMetadata({ title, description, image }), alternates: { canonical: new URL("/privacy", env.NEXT_PUBLIC_SERVER_URL).toString() } };
}

export default async function PrivacyPolicyPage() {
  const page = await getPublishedPageBySlug("privacy");
  if (!page) notFound();
  return <PageSectionRenderer sections={page.sections} fallbackTitle={page.title} />;
}
