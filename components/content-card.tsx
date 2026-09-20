import Link from 'next/link';
import Image from 'next/image';
import { Topic } from '@prisma/client';

interface ContentCardProps {
  content: {
    title: string;
    slug: string;
    thumbnailUrl: string | null;
    durationSeconds: number | null;
    ageMin: number | null;
    ageMax: number | null;
    topics: Topic[];
    excerpt?: string | null;
  };
}

function formatDuration(seconds: number | null) {
  if (!seconds) return null;
  const mins = Math.floor(seconds / 60);
  return `${mins} min`;
}

export function ContentCard({ content }: ContentCardProps) {
  const primaryTopic = content.topics[0]?.name || 'STORY';
  const duration = formatDuration(content.durationSeconds);
  const ageRange =
    content.ageMin && content.ageMax
      ? `${content.ageMin}-${content.ageMax}`
      : content.ageMin
      ? `${content.ageMin}+`
      : null;

  const metadata = [duration, ageRange].filter(Boolean).join(' · ');

  return (
    <article className="bg-card border border-line rounded-[var(--radius-tl)] p-[22px] flex flex-col h-full">
      <Link href={`/explore/${content.slug}`} className="block aspect-[16/10] rounded-2xl bg-[#dceadf] mb-[18px] relative overflow-hidden group">
        {content.thumbnailUrl ? (
          <Image
            src={content.thumbnailUrl}
            alt={content.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full grid place-items-center font-black text-green/50">VIDEO</div>
        )}
      </Link>
      <div className="flex-1">
        <div className="text-xs font-black text-green uppercase tracking-[0.08em] mb-2 flex flex-wrap gap-2">
          <span>{primaryTopic}</span>
          {metadata && <span>· {metadata}</span>}
        </div>
        <Link href={`/explore/${content.slug}`}>
          <h3 className="my-2 text-[22px] font-bold hover:text-green transition-colors line-clamp-2">
            {content.title}
          </h3>
        </Link>
        {content.excerpt && (
          <p className="text-muted line-clamp-2 mt-2">{content.excerpt}</p>
        )}
      </div>
    </article>
  );
}
