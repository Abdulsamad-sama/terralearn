"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { SdgVideo } from "@/components/pages/sdg/sdg-content";

/** Plays one video: YouTube (privacy mode), an uploaded file, or a Vimeo player. */
export function SdgVideoFrame({ video }: { video: SdgVideo }) {
  if (video.kind === "file") {
    return (
      <video key={video.key} src={video.src} controls autoPlay playsInline poster={video.picture?.url} className="aspect-video w-full bg-black">
        <track kind="captions" />
      </video>
    );
  }
  const src =
    video.kind === "youtube"
      ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.src)}?autoplay=1&rel=0&modestbranding=1`
      : `${video.src}${video.src.includes("?") ? "&" : "?"}autoplay=1`;
  return (
    <iframe
      key={video.key}
      src={src}
      title={video.title}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      className="aspect-video w-full border-0 bg-black"
    />
  );
}

/**
 * A pop-up player. With more than one video (the full series) it shows
 * previous and next buttons and the list, so a class can watch them in turn.
 */
export function SdgPlayer({
  videos,
  index,
  onIndexChange,
  onClose,
}: {
  videos: SdgVideo[];
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}) {
  const video = index === null ? undefined : videos[index];
  const many = videos.length > 1;
  return (
    <Dialog open={video !== undefined} onOpenChange={(open) => (open ? undefined : onClose())}>
      <DialogContent className="max-h-[92dvh] gap-3 overflow-y-auto bg-white p-4 sm:max-w-4xl sm:p-5">
        {video && index !== null ? (
          <>
            <DialogTitle className="pr-10 font-display text-2xl font-extrabold tracking-tight text-tl-ink">{video.title}</DialogTitle>
            <div className="overflow-hidden rounded-2xl bg-black">
              <SdgVideoFrame video={video} />
            </div>
            {many ? (
              <>
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onIndexChange(index - 1)}
                    className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 font-extrabold text-tl-blue-text hover:bg-tl-blue-tint disabled:opacity-40"
                  >
                    <ChevronLeft aria-hidden="true" className="size-5" />Previous
                  </button>
                  <span className="text-sm font-bold text-tl-ink-3">{index + 1} of {videos.length}</span>
                  <button
                    type="button"
                    disabled={index === videos.length - 1}
                    onClick={() => onIndexChange(index + 1)}
                    className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 font-extrabold text-tl-blue-text hover:bg-tl-blue-tint disabled:opacity-40"
                  >
                    Next<ChevronRight aria-hidden="true" className="size-5" />
                  </button>
                </div>
                <ol className="grid gap-1 border-t border-tl-line pt-3">
                  {videos.map((item, position) => (
                    <li key={item.key}>
                      <button
                        type="button"
                        aria-current={position === index ? "true" : undefined}
                        onClick={() => onIndexChange(position)}
                        className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left font-bold text-tl-ink-2 hover:bg-tl-soft aria-[current=true]:bg-tl-blue-tint aria-[current=true]:text-tl-blue-dark"
                      >
                        <span className="w-6 text-sm text-tl-ink-3">{position + 1}</span>
                        {item.title}
                      </button>
                    </li>
                  ))}
                </ol>
              </>
            ) : null}
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
