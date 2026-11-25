import Link from "next/link";
import type { PublicVideo } from "@/lib/repositories/content.repository";
import { VideoCover } from "@/components/video/video-cover";
import { cn } from "@/lib/cn";

interface ContentCardProps {
  content: PublicVideo;
}

export function ContentCard({ content }: ContentCardProps) {
  const primaryCategory = content.categories?.[0]?.name;
  const primaryLabel = primaryCategory ?? "STORY";
  const isShort = Boolean(content.isShort);

  const ageRange =
    content.ageMin && content.ageMax
      ? `${content.ageMin}-${content.ageMax}`
      : content.ageMin
      ? `${content.ageMin}+`
      : null;

  const metadata = ageRange ? `Ages ${ageRange}` : null;

  return (
    <article className="bg-card border border-line rounded-(--radius-tl) p-5.5 flex flex-col h-full">
      <Link
        href={`/explore/${content.slug}`}
        className={cn(
          "block rounded-2xl bg-[#dceadf] mb-4.5 relative overflow-hidden group",
          isShort ? "mx-auto aspect-portrait max-h-[80vh] w-full max-w-[45vh]" : "aspect-16/10",
        )}
      >
        <VideoCover
          cover={content.cover}
          title={content.title}
          shape={isShort ? "short" : "landscape"}
          sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"
          className="group-hover:scale-105 transition-transform duration-300"
        />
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
