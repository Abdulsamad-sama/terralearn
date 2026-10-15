import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageSectionRenderer } from "@/components/blocks/page-section-renderer";
import { env } from "@/lib/env";
import { getPublishedPageBySlug, getPublishedPages } from "@/lib/repositories/payload-page.repository";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  const pages = await getPublishedPages();
  return pages.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublishedPageBySlug(slug);
  if (!page) return { title: "Page not found", robots: { index: false, follow: false } };
  const title = page.seo?.metaTitle || page.title;
  const description = page.seo?.metaDescription || undefined;
  const shareImage = page.seo?.shareImage;
  const image = shareImage && typeof shareImage === "object" ? shareImage.url ?? undefined : undefined;
  return {
    title,
    description,
    openGraph: { title, description, ...(image ? { images: [image] } : {}) },
    twitter: { card: "summary_large_image", title, description, ...(image ? { images: [image] } : {}) },
    alternates: { canonical: new URL(`/${page.slug}`, env.NEXT_PUBLIC_SERVER_URL).toString() },
  };
}

export default async function CmsPage({ params }: Props) {
  const { slug } = await params;
  const page = await getPublishedPageBySlug(slug);
  if (!page) notFound();
  return <PageSectionRenderer sections={page.sections} fallbackTitle={page.title} />;
}
