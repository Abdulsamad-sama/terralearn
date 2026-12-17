import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageSectionRenderer } from "@/components/blocks/page-section-renderer";
import { GetStartedFlow } from "@/components/get-started-flow";
import { constructMetadata } from "@/lib/seo";
import { env } from "@/lib/env";
import { getPublishedPageBySlug } from "@/lib/repositories/payload-page.repository";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("get-involved");
  if (!page) {
    return constructMetadata({
      title: "Get Involved | TerraLearn",
      description:
        "Join TerraLearn — as a young learner, educator, partner, or donor. Find your place in our growing community.",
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
      canonical: new URL("/get-involved", env.NEXT_PUBLIC_SERVER_URL).toString(),
    },
  };
}

export default async function GetInvolvedPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const [{ role }, page] = await Promise.all([
    searchParams,
    getPublishedPageBySlug("get-involved"),
  ]);
  if (!page) notFound();
  return (
    <>
      <PageSectionRenderer
        sections={page.sections}
        fallbackTitle={page.title}
      />
      <GetStartedFlow initialRole={role ?? ""} />
    </>
  );
}
