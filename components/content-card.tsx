import Link from 'next/link';
import Image from 'next/image';
import type { PublicVideo } from "@/lib/repositories/content.repository";
import { mediaSrc } from "@/lib/cms/media-url";

interface ContentCardProps {
  content: PublicVideo;
}

export function ContentCard({ content }: ContentCardProps) {
  const primaryCategory = content.categories?.[0]?.name;
  const primaryLabel = primaryCategory ?? "STORY";
  const thumbnail = mediaSrc(content.cover?.url) ?? null;

  const ageRange =
    content.ageMin && content.ageMax
      ? `${content.ageMin}-${content.ageMax}`
      : content.ageMin
      ? `${content.ageMin}+`
      : null;

  const metadata = ageRange ? `Ages ${ageRange}` : null;

  return (
    <article className="bg-card border border-line rounded-(--radius-tl) p-5.5 flex flex-col h-full">
      <Link href={`/explore/${content.slug}`} className="block aspect-16/10 rounded-2xl bg-[#dceadf] mb-4.5 relative overflow-hidden group">
        {thumbnail ? (
          <Image
            src={thumbnail}
            alt={content.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full grid place-items-center font-black text-green/50">STORY</div>
        )}
      </Link>
      <div className="flex-1">
        <div className="text-xs font-black text-green uppercase tracking-[0.08em] mb-2 flex flex-wrap gap-2">
          <span>{primaryLabel}</span>
          {metadata && <span>· {metadata}</span>}
        </div>
        <Link href={`/explore/${content.slug}`}>
          <h3 className="my-2 text-[22px] font-bold hover:text-green transition-colors line-clamp-2">
            {content.title}
          </h3>
        </Link>
        {content.description && (
          <p className="text-muted line-clamp-2 mt-2">{content.description}</p>
        )}
      </div>
    </article>
  );
}
