import { notFound } from 'next/navigation';
import { Container } from '@/components/ui/Container';
import { getContentBySlug, getPublishedContent } from '@/lib/repositories/content.repository';
import { constructMetadata } from '@/lib/seo';
import { ContentCard } from '@/components/content-card';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';

interface ContentDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata(props: ContentDetailPageProps) {
  const params = await props.params;
  const content = await getContentBySlug(params.slug);
  
  if (!content) {
    return constructMetadata({ title: 'Not Found' });
  }

  return constructMetadata({
    title: content.seoTitle || content.title,
    description: content.seoDescription || content.excerpt || undefined,
  });
}

function formatDuration(seconds: number | null | undefined) {
  if (!seconds) return null;
  const mins = Math.floor(seconds / 60);
  return `${mins} min`;
}

export default async function ContentDetailPage(props: ContentDetailPageProps) {
  const params = await props.params;
  const content = await getContentBySlug(params.slug);

  if (!content) {
    notFound();
  }

  const topicsList = content.topics.map(t => t.topic);
  const primaryTopic = topicsList[0];
  const allContent = await getPublishedContent({ topicSlug: primaryTopic?.slug });
  const relatedContent = allContent.filter(c => c.id !== content.id).slice(0, 3);

  const durationSec = content.muxVideo?.durationSeconds ?? content.durationSeconds ?? null;
  const duration = formatDuration(durationSec);
  const ageRange =
    content.ageMin && content.ageMax
      ? `${content.ageMin}-${content.ageMax}`
      : content.ageMin
      ? `${content.ageMin}+`
      : null;

  const thumbnailUrl = content.cover?.url || content.muxVideo?.thumbnailUrl || content.thumbnailUrl || null;
  const playbackId = content.muxVideo?.playbackId;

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
              {topicsList.map(topic => (
                <span key={topic.id} className="text-xs font-black text-green uppercase tracking-[0.08em] bg-white/10 px-3 py-1 rounded-full">
                  {topic.name}
                </span>
              ))}
            </div>
            
            <h1 className="text-[clamp(32px,5vw,56px)] leading-[1.1] tracking-tight font-black mb-6">
              {content.title}
            </h1>
            
            <div className="flex items-center text-[#d5e5de] gap-4 text-sm font-medium">
              {duration && <span>{duration}</span>}
              {duration && ageRange && <span>•</span>}
              {ageRange && <span>Ages {ageRange}</span>}
            </div>
          </div>
        </Container>
      </div>

      <Container className="max-w-4xl -mt-8 relative z-10">
        <div className="aspect-video bg-black rounded-[24px] overflow-hidden shadow-2xl mb-12 relative">
          {playbackId ? (
            <iframe
              src={`https://stream.mux.com/${playbackId}.m3u8`}
              className="w-full h-full border-0"
              allow="autoplay; fullscreen; encrypted-media"
              allowFullScreen
            />
          ) : content.videoUrl ? (
            <video
              src={content.videoUrl}
              controls
              poster={thumbnailUrl || undefined}
              className="w-full h-full object-contain"
            />
          ) : (
            <>
              {thumbnailUrl && (
                <Image src={thumbnailUrl} alt={content.title} fill className="object-cover opacity-50" />
              )}
              <div className="absolute inset-0 grid place-items-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                    <div className="w-0 h-0 border-t-8 border-b-8 border-l-14 border-y-transparent border-l-white ml-1" />
                  </div>
                  <p className="font-bold text-white">Video processing or unavailable</p>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="prose prose-lg max-w-none text-ink">
          {content.excerpt && (
            <p className="text-xl text-muted leading-relaxed mb-12">
              {content.excerpt}
            </p>
          )}
          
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
