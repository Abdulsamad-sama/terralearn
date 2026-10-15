"use client";

import { useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { X, ExternalLink } from "lucide-react";
import { VideoPlayer } from "@/components/admin/video-player";
import type { getContentBySlug } from "@/lib/repositories/content.repository";

type ContentDetail = NonNullable<Awaited<ReturnType<typeof getContentBySlug>>>;

export interface VideoModalProps {
  content: ContentDetail;
}

export function VideoModal({ content }: VideoModalProps) {
  const router = useRouter();

  const dismiss = useCallback(() => {
    router.back();
  }, [router]);

  // Close on Escape key
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dismiss]);

  // Prevent body scroll while modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const muxPlaybackId = content.muxVideo?.playbackId ?? null;
  const youtubeVideoId = content.externalVideo?.providerVideoId ?? null;
  const isShort = content.externalVideo?.isShort ?? false;
  const posterUrl = content.cover?.url ?? content.muxVideo?.thumbnailUrl ?? null;

  const topicsList = content.topics.map((ct) => ct.topic);

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
        aria-hidden="true"
        onClick={dismiss}
      />

      {/* Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={content.title}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      >
        <div
          className="relative w-full sm:max-w-3xl bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[95dvh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-3 flex-shrink-0">
            <div className="flex-1 min-w-0">
              {topicsList.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {topicsList.map((t) => (
                    <Link
                      key={t.id}
                      href={`/explore/topics/${t.slug}`}
                      onClick={dismiss}
                      className="text-xs font-black text-green uppercase tracking-[0.08em] hover:underline"
                    >
                      {t.name}
                    </Link>
                  ))}
                </div>
              )}
              <h2 className="text-xl sm:text-2xl font-black leading-snug text-ink line-clamp-2">
                {content.title}
              </h2>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0 mt-0.5">
              <Link
                href={`/explore/${content.slug}`}
                className="hidden sm:inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink transition-colors font-medium"
                title="Open full page"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Full page
              </Link>
              <button
                onClick={dismiss}
                className="p-1.5 rounded-full hover:bg-gray-100 transition-colors text-muted hover:text-ink"
                aria-label="Close video"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Player */}
          <div className="px-5 pb-3 flex-shrink-0">
            <VideoPlayer
              muxPlaybackId={muxPlaybackId}
              youtubeVideoId={youtubeVideoId}
              isShort={isShort}
              posterUrl={posterUrl}
              title={content.title}
              aspectRatio={isShort ? "9/16" : "16/9"}
              className="rounded-xl overflow-hidden"
            />
          </div>

          {/* Body — scrollable */}
          <div className="overflow-y-auto flex-1 px-5 pb-6">
            {content.excerpt && (
              <p className="text-muted leading-relaxed mb-4">{content.excerpt}</p>
            )}

            {content.description && (
              <p className="text-sm text-muted leading-relaxed whitespace-pre-wrap">
                {content.description}
              </p>
            )}

            <div className="mt-4 pt-4 border-t border-line flex items-center justify-between gap-4">
              <Link
                href={`/explore/${content.slug}`}
                onClick={dismiss}
                className="inline-flex items-center gap-2 text-sm font-bold text-green hover:underline"
              >
                <ExternalLink className="w-4 h-4" />
                Open full page
              </Link>

              {(content.ageMin ?? content.ageMax) && (
                <span className="text-xs text-muted">
                  Ages{" "}
                  {content.ageMin && content.ageMax
                    ? `${content.ageMin}–${content.ageMax}`
                    : `${content.ageMin ?? content.ageMax}+`}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
