"use client";

import { useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { X, ExternalLink } from "lucide-react";
import { VideoPlayer } from "@/components/admin/video-player";
import { mediaSrc } from "@/lib/cms/media-url";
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

  const youtubeVideoId = content.providerVideoId;
  const isShort = content.isShort ?? false;
  const posterUrl = mediaSrc(content.cover?.url) ?? null;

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
          <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-3 shrink-0">
            <div className="flex-1 min-w-0">
              {content.categories.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {content.categories.map((category) => (
                    <Link
                      key={category.id}
                      href={`/categories/${category.slug}`}
                      onClick={dismiss}
                      className="text-xs font-black text-green uppercase tracking-[0.08em] hover:underline"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              )}
              <h2 className="text-xl sm:text-2xl font-black leading-snug text-ink line-clamp-2">
                {content.title}
              </h2>
            </div>
            <div className="flex items-center gap-2 shrink-0 mt-0.5">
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
          <div className="px-5 pb-3 shrink-0">
            <VideoPlayer
              youtubeVideoId={youtubeVideoId}
              isShort={isShort}
              poster={content.cover}
              posterUrl={posterUrl}
              title={content.title}
              aspectRatio={isShort ? "9/16" : "16/9"}
              className="rounded-xl overflow-hidden"
            />
          </div>

          {/* Body — scrollable */}
          <div className="overflow-y-auto flex-1 px-5 pb-6">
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
