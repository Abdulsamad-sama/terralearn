"use client";

/**
 * VideoPlayer — renders a Mux HLS player or a YouTube privacy-enhanced embed.
 * Falls back gracefully if the video is unavailable.
 */

import { useState } from "react";
import Image from "next/image";
import { buildYouTubeEmbedUrl } from "@/lib/video/youtube-shared";
import { AlertCircleIcon, PlayCircleIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";

export interface VideoPlayerProps {
  /** Mux playback ID (for Mux video) */
  muxPlaybackId?: string | null;
  /** YouTube video ID */
  youtubeVideoId?: string | null;
  /** Whether the YouTube video is a Short */
  isShort?: boolean;
  /** Poster/thumbnail image URL */
  posterUrl?: string | null;
  /** Video title for accessibility */
  title?: string;
  /** Extra className for the outer container */
  className?: string;
  /** Aspect ratio class (default 16/9) */
  aspectRatio?: "16/9" | "9/16" | "4/3" | "1/1";
}

const ASPECT_CLASSES: Record<NonNullable<VideoPlayerProps["aspectRatio"]>, string> = {
  "16/9": "aspect-video",
  "9/16": "aspect-portrait",
  "4/3": "aspect-classic",
  "1/1": "aspect-square",
};

export function VideoPlayer({
  muxPlaybackId,
  youtubeVideoId,
  isShort = false,
  posterUrl,
  title = "Video",
  className,
  aspectRatio = "16/9",
}: VideoPlayerProps) {
  const [error, setError] = useState(false);
  const [youtubeStarted, setYoutubeStarted] = useState(false);
  const aspectClass = ASPECT_CLASSES[aspectRatio];

  // No source available
  if (!muxPlaybackId && !youtubeVideoId) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-lg bg-surface-muted text-muted",
          aspectClass,
          className
        )}
        role="img"
        aria-label="No video available"
      >
        <PlayCircleIcon className="h-10 w-10 opacity-40" />
        <span className="text-sm">No video source</span>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-lg bg-error/5 text-error",
          aspectClass,
          className
        )}
        role="alert"
      >
        <AlertCircleIcon className="h-8 w-8 opacity-60" />
        <span className="text-sm">Video unavailable</span>
      </div>
    );
  }

  // YouTube embed
  if (youtubeVideoId) {
    const finalAspect = isShort ? ASPECT_CLASSES["9/16"] : aspectClass;

    return (
      <div className={cn("overflow-hidden rounded-lg bg-black", finalAspect, className)}>
        {youtubeStarted ? (
          <iframe
            src={buildYouTubeEmbedUrl(youtubeVideoId, { autoplay: true, controls: true })}
            title={title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            onError={() => setError(true)}
            loading="lazy"
          />
        ) : (
          <div className="relative grid h-full w-full place-items-center bg-ink">
            {posterUrl ? (
              <Image src={posterUrl} alt="" fill sizes="(max-width: 768px) 100vw, 768px" className="object-cover" />
            ) : null}
            <Button
              type="button"
              variant="default"
              size="icon-lg"
              className="relative z-10 size-16 rounded-full border border-paper/60 bg-ink/80 text-paper hover:bg-ink"
              aria-label={`Play ${title}`}
              onClick={() => setYoutubeStarted(true)}
            >
              <PlayCircleIcon className="size-9" aria-hidden="true" />
            </Button>
          </div>
        )}
      </div>
    );
  }

  // Mux HLS player using native <video>
  // Mux streams are available at: https://stream.mux.com/{playbackId}.m3u8
  const muxStreamUrl = `https://stream.mux.com/${muxPlaybackId}.m3u8`;

  return (
    <div className={cn("overflow-hidden rounded-lg bg-black", aspectClass, className)}>
      <video
        src={muxStreamUrl}
        poster={posterUrl ?? undefined}
        title={title}
        controls
        playsInline
        preload="metadata"
        className="h-full w-full object-contain"
        onError={() => setError(true)}
        aria-label={title}
      >
        <track kind="captions" label="English" default />
        Your browser does not support the video element.
      </video>
    </div>
  );
}
