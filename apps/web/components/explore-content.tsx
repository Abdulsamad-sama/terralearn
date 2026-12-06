"use client";

import { useSearchParams } from "next/navigation";
import type { Category } from "@/payload-types";
import type { PublicVideo } from "@/lib/repositories/content.repository";
import { ContentCard } from "@/components/content-card";
import { CategoryFilter } from "@/components/category-filter";

export function ExploreContent({
  videos,
  categories,
  featuredVideos,
}: {
  videos: PublicVideo[];
  categories: Category[];
  featuredVideos: PublicVideo[];
}) {
  const searchParams = useSearchParams();
  const categorySlug = searchParams.get("category");
  const filteredVideos = categorySlug
    ? videos.filter((video) => video.categories.some((category) => category.slug === categorySlug))
    : videos;
  const featuredIds = new Set(featuredVideos.slice(0, 4).map((video) => video.id));
  const latestVideos = categorySlug
    ? filteredVideos
    : filteredVideos.filter((video) => !featuredIds.has(video.id));

  return (
    <>
      <CategoryFilter categories={categories} />
      {!categorySlug && featuredVideos.length > 0 ? (
        <section className="mb-16" aria-labelledby="featured-stories-heading">
          <h2 id="featured-stories-heading" className="mb-6 text-2xl font-bold">Featured Stories</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {featuredVideos.slice(0, 4).map((video) => <ContentCard key={video.id} content={video} />)}
          </div>
        </section>
      ) : null}
      {latestVideos.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {latestVideos.map((video) => <ContentCard key={video.id} content={video} />)}
        </div>
      ) : (
        <div className="rounded-(--radius-tl) border border-line bg-card py-20 text-center">
          <h2 className="mb-2 text-2xl font-bold">No stories found</h2>
          <p className="mx-auto max-w-md text-muted">
            {categorySlug
              ? "We don't have any stories for this category yet. Check back soon!"
              : "We're currently working on our first stories. Check back soon!"}
          </p>
        </div>
      )}
    </>
  );
}
