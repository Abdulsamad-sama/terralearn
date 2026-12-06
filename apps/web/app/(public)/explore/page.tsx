import { Suspense } from "react";
import { Container } from "@/components/ui/Container";
import { constructMetadata } from "@/lib/seo";
import { getPublishedContent, getFeaturedContent } from "@/lib/repositories/content.repository";
import { getPublicCategories } from "@/lib/repositories/payload-category.repository";
import { ExploreContent } from "@/components/explore-content";

export const metadata = constructMetadata({
  title: "Explore",
  description: "Explore environmental and developmental stories on TerraLearn.",
});

export const revalidate = 3600;

export default async function ExplorePage() {
  const [videos, categories, featuredVideos] = await Promise.all([
    getPublishedContent(),
    getPublicCategories(),
    getFeaturedContent(),
  ]);

  return (
    <Container className="py-12 md:py-20">
      <div className="max-w-3xl mb-12">
        <h1 className="text-4xl md:text-5xl font-black text-ink mb-4">Explore</h1>
        <p className="text-xl text-muted">
          Discover short, visual stories designed to make important ideas easier to understand.
        </p>
      </div>

      <Suspense fallback={<div className="py-12 text-center text-muted" role="status">Loading stories…</div>}>
        <ExploreContent videos={videos} categories={categories} featuredVideos={featuredVideos} />
      </Suspense>
    </Container>
  );
}
