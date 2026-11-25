"use client";

import * as React from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { VideoPlayer } from "@/components/admin/video-player";
import { mediaSrc } from "@/lib/cms/media-url";
import { cn } from "@/lib/cn";
import type { Category, Media } from "@/payload-types";

export interface VideoDialogItem {
  id?: number | string;
  title: string;
  slug: string;
  providerVideoId?: string | null;
  sourceUrl?: string | null;
  isShort?: boolean | null;
  cover?: Media | null | number;
  description?: string | null;
  ageMin?: number | null;
  ageMax?: number | null;
  categories?: (Category | number | { id?: number | string; name?: string; slug?: string })[] | null;
}

export interface VideoDialogProps {
  video: VideoDialogItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function resolveCoverMedia(cover: VideoDialogItem["cover"]): Media | null {
  if (typeof cover === "object" && cover !== null) return cover as Media;
  return null;
}

export function VideoDialog({ video, open, onOpenChange }: VideoDialogProps) {
  if (!video) return null;

  const isMux =
    Boolean(video.sourceUrl?.includes("mux.com")) ||
    Boolean(video.sourceUrl?.startsWith("mux:"));
  const muxPlaybackId = isMux ? video.providerVideoId : null;
  const youtubeVideoId = !isMux ? video.providerVideoId : null;

  const isShort = Boolean(video.isShort);
  const coverMedia = resolveCoverMedia(video.cover);
  const posterUrl = mediaSrc(coverMedia?.url) ?? null;

  const ageRange =
    video.ageMin && video.ageMax
      ? `${video.ageMin}–${video.ageMax}`
      : video.ageMin ?? video.ageMax
      ? `${video.ageMin ?? video.ageMax}+`
      : null;

  const categoryList = (video.categories ?? []).flatMap((cat) =>
    typeof cat === "object" && cat !== null && "name" in cat && cat.name ? [cat] : [],
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "max-h-[92dvh] overflow-y-auto p-5 sm:p-6",
          isShort ? "sm:max-w-md" : "sm:max-w-3xl",
        )}
      >
        <DialogHeader className="gap-1.5 text-left">
          {categoryList.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-1">
              {categoryList.map((cat) => (
                <span
                  key={cat.id ?? cat.slug ?? cat.name}
                  className="text-xs font-black text-green uppercase tracking-[0.08em]"
                >
                  {cat.name}
                </span>
              ))}
            </div>
          )}
          <DialogTitle className="text-xl sm:text-2xl font-black text-ink leading-snug">
            {video.title}
          </DialogTitle>
          {ageRange && (
            <p className="text-xs font-semibold text-muted">Ages {ageRange}</p>
          )}
        </DialogHeader>

        {/* Video Player — only rendered while dialog is open to avoid background playback */}
        <div className="my-2 overflow-hidden rounded-xl bg-black">
          {open && (
            <VideoPlayer
              muxPlaybackId={muxPlaybackId}
              youtubeVideoId={youtubeVideoId}
              isShort={isShort}
              poster={coverMedia}
              posterUrl={posterUrl}
              title={video.title}
              aspectRatio={isShort ? "9/16" : "16/9"}
            />
          )}
        </div>

        {video.description && (
          <DialogDescription className="text-sm text-muted leading-relaxed whitespace-pre-wrap">
            {video.description}
          </DialogDescription>
        )}

        <div className="mt-2 pt-3 border-t border-line flex items-center justify-between">
          <Link
            href={`/explore/${video.slug}`}
            onClick={() => onOpenChange(false)}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-green hover:underline"
          >
            <ExternalLink className="size-4" />
            Watch full video
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}
