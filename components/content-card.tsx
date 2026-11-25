"use client";

import { useState } from "react";
import Link from "next/link";
import { PlayCircle } from "lucide-react";
import type { PublicVideo } from "@/lib/repositories/content.repository";
import { VideoCover } from "@/components/video/video-cover";
import { VideoDialog } from "@/components/video/video-dialog";
import { cn } from "@/lib/cn";

interface ContentCardProps {
  content: PublicVideo;
}

export function ContentCard({ content }: ContentCardProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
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
    <>
      <article className="bg-card border border-line rounded-(--radius-tl) p-5.5 flex flex-col h-full">
        <div className="relative mb-4.5">
          <button
            type="button"
            onClick={() => setDialogOpen(true)}
            aria-label={`Watch ${content.title}`}
            className={cn(
              "block w-full rounded-2xl bg-[#dceadf] relative overflow-hidden group text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green",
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
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <PlayCircle className="size-12 text-white drop-shadow-md" />
            </div>
          </button>
        </div>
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

      <VideoDialog
        video={content}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </>
  );
}
