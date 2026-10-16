"use client";

/**
 * VideoSourceField — lets the editor pick the video source type (Mux or YouTube)
 * and input the source details. Returns a structured value via onChange.
 */

import { useState, useId } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Loader2Icon,
  CheckCircle2Icon,
  AlertCircleIcon,
  VideoIcon,
  ExternalLinkIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { fetchYouTubeMetadataAction, createMuxUploadAction } from "@/app/(admin)/_legacy/admin/videos/actions";
import { parseYouTubeUrl } from "@/lib/video/youtube-shared";

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

export type VideoSourceType = "NONE" | "MUX" | "YOUTUBE";

export interface MuxVideoSource {
  type: "MUX";
  contentId: string;
  muxVideoId: string;
  uploadId: string;
  uploadUrl: string;
  status: "pending_upload" | "uploading" | "done";
}

export interface YouTubeVideoSource {
  type: "YOUTUBE";
  videoId: string;
  canonicalUrl: string;
  isShort: boolean;
  thumbnailMediaId: string | null;
  thumbnailUrl: string | null;
  title: string;
}

export type VideoSource = MuxVideoSource | YouTubeVideoSource | null;

interface VideoSourceFieldProps {
  contentId?: string; // if editing existing content
  currentMuxPlaybackId?: string | null;
  currentYouTubeVideoId?: string | null;
  currentYouTubeIsShort?: boolean;
  onSourceResolved?: (source: VideoSource) => void;
  className?: string;
}

const SOURCE_TYPES: Array<{ value: VideoSourceType; label: string; icon: React.ReactNode }> = [
  { value: "NONE", label: "No Video", icon: null },
  { value: "MUX", label: "Upload to Mux", icon: <VideoIcon className="h-4 w-4" /> },
  { value: "YOUTUBE", label: "YouTube Link", icon: <YoutubeIcon className="h-4 w-4" /> },
];

export function VideoSourceField({
  currentMuxPlaybackId,
  currentYouTubeVideoId,
  currentYouTubeIsShort,
  onSourceResolved,
  className,
}: VideoSourceFieldProps) {
  const titleId = useId();
  const urlId = useId();

  const initial: VideoSourceType = currentMuxPlaybackId
    ? "MUX"
    : currentYouTubeVideoId
    ? "YOUTUBE"
    : "NONE";

  const [sourceType, setSourceType] = useState<VideoSourceType>(initial);
  const [muxTitle, setMuxTitle] = useState("");
  const [muxStatus, setMuxStatus] = useState<"idle" | "creating" | "ready">("idle");
  const [muxUploadUrl, setMuxUploadUrl] = useState<string | null>(null);
  const [muxError, setMuxError] = useState<string | null>(null);
  const [resolvedMux, setResolvedMux] = useState<MuxVideoSource | null>(null);

  const [ytUrl, setYtUrl] = useState(
    currentYouTubeVideoId
      ? currentYouTubeIsShort
        ? `https://www.youtube.com/shorts/${currentYouTubeVideoId}`
        : `https://www.youtube.com/watch?v=${currentYouTubeVideoId}`
      : ""
  );
  const [ytStatus, setYtStatus] = useState<"idle" | "fetching" | "resolved" | "error">(
    currentYouTubeVideoId ? "resolved" : "idle"
  );
  const [ytResolved, setYtResolved] = useState<YouTubeVideoSource | null>(
    currentYouTubeVideoId
      ? {
          type: "YOUTUBE",
          videoId: currentYouTubeVideoId,
          canonicalUrl: currentYouTubeIsShort
            ? `https://www.youtube.com/shorts/${currentYouTubeVideoId}`
            : `https://www.youtube.com/watch?v=${currentYouTubeVideoId}`,
          isShort: currentYouTubeIsShort ?? false,
          thumbnailMediaId: null,
          thumbnailUrl: null,
          title: "",
        }
      : null
  );
  const [ytError, setYtError] = useState<string | null>(null);

  function handleTypeChange(type: VideoSourceType) {
    setSourceType(type);
    onSourceResolved?.(null);
  }

  // ─── Mux ───────────────────────────────────────────────────────────────────

  async function handleCreateMuxUpload() {
    if (!muxTitle.trim()) {
      setMuxError("Please enter a video title before uploading.");
      return;
    }
    setMuxStatus("creating");
    setMuxError(null);

    const res = await createMuxUploadAction({
      title: muxTitle.trim(),
      corsOrigin: typeof window !== "undefined" ? window.location.origin : "*",
    });

    if (!res.ok) {
      setMuxStatus("idle");
      setMuxError(res.error.message);
      return;
    }

    const source: MuxVideoSource = {
      type: "MUX",
      contentId: res.data.contentId,
      muxVideoId: res.data.muxVideoId,
      uploadId: res.data.uploadId,
      uploadUrl: res.data.uploadUrl,
      status: "pending_upload",
    };
    setMuxUploadUrl(res.data.uploadUrl);
    setResolvedMux(source);
    setMuxStatus("ready");
    onSourceResolved?.(source);
  }

  // ─── YouTube ───────────────────────────────────────────────────────────────

  async function handleFetchYouTube() {
    if (!ytUrl.trim()) {
      setYtError("Please enter a YouTube URL.");
      return;
    }

    const quickCheck = parseYouTubeUrl(ytUrl.trim());
    if (!quickCheck) {
      setYtError("That doesn't look like a valid YouTube URL. Try a watch, shorts, or share link.");
      return;
    }

    setYtStatus("fetching");
    setYtError(null);
    setYtResolved(null);

    const res = await fetchYouTubeMetadataAction({ url: ytUrl.trim(), copyThumbnail: true });

    if (!res.ok) {
      setYtStatus("error");
      setYtError(res.error.message);
      return;
    }

    const source: YouTubeVideoSource = {
      type: "YOUTUBE",
      videoId: res.data.videoId,
      canonicalUrl: res.data.canonicalUrl,
      isShort: res.data.isShort,
      thumbnailMediaId: res.data.thumbnailMediaId,
      thumbnailUrl: res.data.thumbnailUrl,
      title: res.data.title,
    };
    setYtResolved(source);
    setYtStatus("resolved");
    onSourceResolved?.(source);
  }

  return (
    <fieldset className={cn("space-y-4", className)}>
      <legend className="text-sm font-semibold text-ink">Video Source</legend>

      {/* Type selector */}
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Video source type">
        {SOURCE_TYPES.map(({ value, label, icon }) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={sourceType === value}
            onClick={() => handleTypeChange(value)}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium border transition-colors",
              sourceType === value
                ? "bg-brand text-white border-brand"
                : "bg-surface text-muted border-line hover:bg-surface-muted hover:text-ink"
            )}
          >
            {icon}
            {label}
          </button>
        ))}
      </div>

      {/* Mux upload panel */}
      {sourceType === "MUX" && (
        <div className="rounded-lg border border-line bg-surface-muted p-4 space-y-3">
          {currentMuxPlaybackId && (
            <div className="flex items-center gap-2 text-sm text-success">
              <CheckCircle2Icon className="h-4 w-4 shrink-0" />
              <span>Video uploaded. Playback ID: <code className="font-mono text-xs">{currentMuxPlaybackId}</code></span>
            </div>
          )}

          {muxStatus === "ready" && muxUploadUrl ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-success">
                <CheckCircle2Icon className="h-4 w-4 shrink-0" />
                <span>Upload URL generated. Use the URL below to upload your video file.</span>
              </div>
              <div className="flex items-center gap-2">
                <code className="flex-1 rounded border border-line bg-surface px-3 py-1.5 font-mono text-xs text-muted truncate">
                  {muxUploadUrl}
                </code>
                <a
                  href={muxUploadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-brand hover:underline text-xs flex items-center gap-1"
                >
                  Open <ExternalLinkIcon className="h-3 w-3" />
                </a>
              </div>
              <p className="text-xs text-muted">
                Mux will process the video automatically. Status updates via webhook.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <Label htmlFor={titleId}>Video Title</Label>
                <Input
                  id={titleId}
                  value={muxTitle}
                  onChange={(e) => setMuxTitle(e.target.value)}
                  placeholder="e.g. Why Clean Energy Matters"
                  className="mt-1"
                  disabled={muxStatus === "creating"}
                />
                <p className="mt-1 text-xs text-muted">
                  A working title for this upload. You can edit it later.
                </p>
              </div>
              {muxError && (
                <div className="flex items-start gap-2 rounded-md bg-error/10 p-2 text-sm text-error">
                  <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
                  {muxError}
                </div>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={handleCreateMuxUpload}
                disabled={muxStatus === "creating"}
              >
                {muxStatus === "creating" && <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />}
                Generate Mux Upload URL
              </Button>
            </div>
          )}
        </div>
      )}

      {/* YouTube panel */}
      {sourceType === "YOUTUBE" && (
        <div className="rounded-lg border border-line bg-surface-muted p-4 space-y-3">
          <div className="flex gap-2">
            <Input
              id={urlId}
              type="url"
              value={ytUrl}
              onChange={(e) => {
                setYtUrl(e.target.value);
                setYtStatus("idle");
                setYtResolved(null);
                setYtError(null);
              }}
              placeholder="https://www.youtube.com/watch?v=... or youtu.be/..."
              className="flex-1"
              disabled={ytStatus === "fetching"}
              aria-label="YouTube video URL"
              aria-describedby={ytError ? `${urlId}-error` : undefined}
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleFetchYouTube}
              disabled={ytStatus === "fetching" || !ytUrl.trim()}
            >
              {ytStatus === "fetching" ? (
                <Loader2Icon className="h-4 w-4 animate-spin" />
              ) : (
                "Fetch"
              )}
            </Button>
          </div>

          {ytError && (
            <div id={`${urlId}-error`} className="flex items-start gap-2 rounded-md bg-error/10 p-2 text-sm text-error">
              <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
              {ytError}
            </div>
          )}

          {ytStatus === "resolved" && ytResolved && (
            <div className="flex items-start gap-3 rounded-md border border-success/30 bg-success/5 p-3">
              {ytResolved.thumbnailUrl && (
                <Image
                  src={ytResolved.thumbnailUrl}
                  alt="YouTube thumbnail"
                  width={80}
                  height={48}
                  unoptimized
                  className="h-12 w-20 shrink-0 rounded object-cover"
                />
              )}
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink truncate">
                  {ytResolved.title || "YouTube video"}
                </p>
                <p className="mt-0.5 text-xs text-muted font-mono">{ytResolved.videoId}</p>
                {ytResolved.isShort && (
                  <span className="mt-1 inline-flex items-center rounded-full bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand">
                    Short
                  </span>
                )}
              </div>
              <CheckCircle2Icon className="ml-auto h-5 w-5 shrink-0 text-success" />
            </div>
          )}

          <p className="text-xs text-muted">
            Paste any YouTube watch, share, shorts, or embed URL. We&apos;ll fetch the title and thumbnail automatically.
          </p>
        </div>
      )}

      {/* Hidden fields — passed to the form on submit by parent */}
      {resolvedMux && (
        <input type="hidden" name="mux_content_id" value={resolvedMux.contentId} />
      )}
      {ytResolved && ytStatus === "resolved" && (
        <>
          <input type="hidden" name="yt_video_id" value={ytResolved.videoId} />
          <input type="hidden" name="yt_canonical_url" value={ytResolved.canonicalUrl} />
          <input type="hidden" name="yt_is_short" value={String(ytResolved.isShort)} />
          {ytResolved.thumbnailMediaId && (
            <input type="hidden" name="yt_thumbnail_media_id" value={ytResolved.thumbnailMediaId} />
          )}
        </>
      )}
    </fieldset>
  );
}
