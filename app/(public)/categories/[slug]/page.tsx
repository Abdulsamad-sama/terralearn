import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/ui/Container";
import { ContentCard } from "@/components/content-card";
import { cn } from "@/lib/cn";
import { constructMetadata } from "@/lib/seo";
import { getPublicCategories, getPublicCategoryBySlug } from "@/lib/repositories/payload-category.repository";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 300;

export async function generateMetadata({ params }: CategoryPageProps) {
  const { slug } = await params;
  const result = await getPublicCategoryBySlug(slug);
  if (!result) return constructMetadata({ title: "Category Not Found" });

  return constructMetadata({
    title: result.category.name,
    description: result.category.description ?? `Explore ${result.category.name} videos on TerraLearn.`,
  });
}

export async function generateStaticParams() {
  const categories = await getPublicCategories();
  return categories.map((category) => ({ slug: category.slug }));
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const result = await getPublicCategoryBySlug(slug);
  if (!result) notFound();

  const { category, videos } = result;
  return (
    <main className="pb-16">
      <Container className="py-12 md:py-16">
        <Badge variant="secondary" className="mb-4">Category</Badge>
        <h1 className="text-4xl font-bold text-ink md:text-5xl">{category.name}</h1>
        {category.description && <p className="mt-4 max-w-2xl text-lg text-muted">{category.description}</p>}
        <p className="mt-3 text-sm text-muted">
          {videos.length} {videos.length === 1 ? "video" : "videos"}
        </p>
      </Container>

      <Container>
        {videos.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <h2 className="text-xl font-semibold text-ink">No videos in this category yet</h2>
              <p className="mt-2 text-muted">Check back soon for new stories.</p>
              <Link className={cn(buttonVariants({ variant: "outline" }), "mt-6")} href="/explore">
                Browse Explore
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => {
              const cover = video.cover && typeof video.cover === "object" && typeof video.cover.url === "string"
                ? { url: video.cover.url }
                : null;
              return (
                <ContentCard
                  key={video.id}
                  content={{
                    title: video.title,
                    slug: video.slug,
                    excerpt: video.description,
                    ageMin: video.ageMin,
                    ageMax: video.ageMax,
                    cover,
                    categories: [{ name: category.name }],
                  }}
                />
              );
            })}
          </div>
        )}
      </Container>
    </main>
  );
}
