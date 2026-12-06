import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageSectionRenderer } from "@/components/blocks/page-section-renderer";
import { constructMetadata } from "@/lib/seo";
import { env } from "@/lib/env";
import { getPublishedPageBySlug } from "@/lib/repositories/payload-page.repository";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("partners");
  if (!page) {
    return constructMetadata({
      title: "Schools & Partners | TerraLearn",
      description:
        "Collaborate with TerraLearn as a school, NGO, or partner organization. Bring engaging environmental education to your community.",
    });
  }
  const title = page.seo?.metaTitle ?? page.title;
  const description = page.seo?.metaDescription ?? undefined;
  const shareImage = page.seo?.shareImage;
  const image =
    typeof shareImage === "object" && shareImage !== null
      ? (shareImage.url ?? undefined)
      : undefined;
  return {
    ...constructMetadata({ title, description, image }),
    alternates: {
      canonical: new URL("/partners", env.NEXT_PUBLIC_SERVER_URL).toString(),
    },
  };
}

export default async function PartnersPage() {
  const page = await getPublishedPageBySlug("partners");
  if (!page) notFound();
  return (
    <PageSectionRenderer
      sections={page.sections}
      fallbackTitle={page.title}
    />
  );
}
