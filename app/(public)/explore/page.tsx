import { Container } from "@/components/ui/Container";
import { constructMetadata } from "@/lib/seo";
import { getPublishedContent, getFeaturedContent } from "@/lib/repositories/content.repository";
import { getPublicCategories } from "@/lib/repositories/payload-category.repository";
import { ContentCard } from "@/components/content-card";
import { CategoryFilter } from "@/components/category-filter";

export const metadata = constructMetadata({
  title: "Explore",
  description: "Explore environmental and developmental stories on TerraLearn.",
});

interface ExplorePageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function ExplorePage(props: ExplorePageProps) {
  const searchParams = await props.searchParams;
  const categorySlug = typeof searchParams.category === 'string' ? searchParams.category : undefined;
  
  const [allContent, categories, featuredContentList] = await Promise.all([
    getPublishedContent({ topicSlug: categorySlug }),
    getPublicCategories(),
    !categorySlug ? getFeaturedContent() : Promise.resolve([])
  ]);

  const featuredIds = new Set(featuredContentList.slice(0, 4).map(item => item.id));
  const content = allContent.filter(item => !featuredIds.has(item.id));

  return (
    <Container className="py-12 md:py-20">
      <div className="max-w-3xl mb-12">
        <h1 className="text-4xl md:text-5xl font-black text-ink mb-4">Explore</h1>
        <p className="text-xl text-muted">
          Discover short, visual stories designed to make important ideas easier to understand.
        </p>
      </div>

      <CategoryFilter categories={categories} />

      {!categorySlug && featuredContentList.length > 0 && (
        <div className="mb-16">
          <h2 className="text-2xl font-bold mb-6">Featured Stories</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredContentList.slice(0, 4).map((item) => (
              <ContentCard key={item.id} content={item} />
            ))}
          </div>
        </div>
      )}

      {content.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {content.map((item) => (
            <ContentCard key={item.id} content={item} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-card border border-line rounded-[30px]">
          <h2 className="text-2xl font-bold mb-2">No stories found</h2>
          <p className="text-muted max-w-md mx-auto">
            {categorySlug
              ? "We don't have any stories for this category yet. Check back soon!"
              : "We're currently working on our first stories. Check back soon!"}
          </p>
        </div>
      )}
    </Container>
  );
}
