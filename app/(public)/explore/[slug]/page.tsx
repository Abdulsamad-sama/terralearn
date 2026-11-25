import { notFound } from 'next/navigation';
import { Container } from '@/components/ui/Container';
import { getContentBySlug, getPublishedContent } from '@/lib/repositories/content.repository';
import { constructMetadata } from '@/lib/seo';
import { getSiteSettings } from '@/lib/settings';
import { ContentCard } from '@/components/content-card';
import { VideoPlayer } from '@/components/admin/video-player';
import { mediaSrc } from '@/lib/cms/media-url';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const revalidate = 3600;

export async function generateStaticParams() {
  const videos = await getPublishedContent();
  return videos.map(({ slug }) => ({ slug }));
}

interface ContentDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata(props: ContentDetailPageProps) {
  const params = await props.params;
  const [content, settings] = await Promise.all([
    getContentBySlug(params.slug),
    getSiteSettings(),
  ]);

  if (!content) {
    return constructMetadata({ title: 'Not Found' });
  }

  const rawDescription = content.seo?.description || content.description || undefined;
  const description = rawDescription ? rawDescription.slice(0, 160) : undefined;
  const image = mediaSrc(content.cover?.url) ?? settings.defaultShareImageUrl ?? undefined;

  return constructMetadata({
    title: content.seo?.title || content.title,
    description,
    image,
  });
}

export default async function ContentDetailPage(props: ContentDetailPageProps) {
  const params = await props.params;
  const content = await getContentBySlug(params.slug);

  if (!content) {
    notFound();
  }

  const categories = content.categories;
  const primaryCategory = categories[0];
  const allContent = await getPublishedContent({ categorySlug: primaryCategory?.slug });
  const relatedContent = allContent.filter(c => c.id !== content.id).slice(0, 3);
  const ageRange =
    content.ageMin && content.ageMax
      ? `${content.ageMin}-${content.ageMax}`
      : content.ageMin
      ? `${content.ageMin}+`
      : null;

  const thumbnailUrl = mediaSrc(content.cover?.url) ?? null;
  const youtubeVideoId = content.providerVideoId;
  const isShort = content.isShort ?? false;

  return (
    <main className="pb-20">
      <div className="bg-ink text-white pt-8 pb-12 lg:pt-12 lg:pb-16">
        <Container>
          <Link href="/explore" className="inline-flex items-center text-[#d5e5de] hover:text-white transition-colors mb-8 text-sm font-bold">
            <ArrowLeft size={16} className="mr-2" />
            Back to Explore
          </Link>

          <div className="max-w-4xl">
            <div className="flex flex-wrap gap-2 mb-4">
              {categories.map(category => (
                <Link key={category.id} href={`/categories/${category.slug}`} className="text-xs font-black text-green uppercase tracking-[0.08em] bg-white/10 px-3 py-1 rounded-full">
                  {category.name}
                </Link>
              ))}
            </div>
            
            <h1 className="text-[clamp(32px,5vw,56px)] leading-[1.1] tracking-tight font-black mb-6">
              {content.title}
            </h1>
            
            <div className="flex items-center text-[#d5e5de] gap-4 text-sm font-medium">
              {ageRange && <span>Ages {ageRange}</span>}
            </div>
          </div>
        </Container>
      </div>

      <Container className="max-w-4xl -mt-8 relative z-10">
        <VideoPlayer
            youtubeVideoId={youtubeVideoId}
            isShort={isShort}
            poster={content.cover}
            posterUrl={thumbnailUrl}
            title={content.title}
            className="rounded-[24px] shadow-2xl mb-12"
          />

        <div className="prose prose-lg max-w-none text-ink">
          {content.description && (
            <div className="mb-12">
              <h2 className="text-2xl font-bold mb-4">About this story</h2>
              <div className="text-muted leading-relaxed whitespace-pre-wrap">
                {content.description}
              </div>
            </div>
          )}

          {content.transcript && (
            <details className="group bg-paper rounded-[24px] border border-line overflow-hidden">
              <summary className="p-6 text-xl font-bold cursor-pointer hover:bg-black/5 transition-colors list-none flex justify-between items-center">
                Transcript
                <span className="transform group-open:rotate-180 transition-transform">
                  ▼
                </span>
              </summary>
              <div className="px-6 pb-6 text-muted leading-relaxed whitespace-pre-wrap border-t border-line pt-6">
                {content.transcript}
              </div>
            </details>
          )}
        </div>
      </Container>

      {relatedContent.length > 0 && (
        <Container className="mt-24">
          <h2 className="text-3xl font-black mb-8 text-ink">More like this</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedContent.map(item => (
              <ContentCard key={item.id} content={item} />
            ))}
          </div>
        </Container>
      )}
    </main>
  );
}
