import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { requireRole } from "@/lib/_legacy/auth-check";
import { ArrowLeftIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button-variants";
import { Badge } from "@/components/ui/badge";
import { VideoPlayer } from "@/components/admin/video-player";
import { CopyButton } from "./copy-button";
import { DeleteVideoButton } from "./delete-video-button";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  const content = await prisma.content.findUnique({
    where: { id: resolvedParams.id, type: "VIDEO" },
    select: { title: true },
  });
  return { title: content ? `${content.title} | Videos` : "Video Details" };
}

const MUX_STATUS_BADGE: Record<
  string,
  { label: string; variant: "success" | "warning" | "destructive" | "secondary" }
> = {
  READY: { label: "Ready", variant: "success" },
  ERRORED: { label: "Error", variant: "destructive" },
  PROCESSING: { label: "Processing", variant: "warning" },
  PREPARING: { label: "Preparing", variant: "warning" },
  UPLOADING: { label: "Uploading", variant: "warning" },
};

function formatDuration(seconds: number | null | undefined): string {
  if (!seconds) return "—";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

export default async function VideoDetailPage({ params }: Props) {
  await requireRole("ADMIN", "EDITOR");
  const resolvedParams = await params;

  const content = await prisma.content.findUnique({
    where: { id: resolvedParams.id, type: "VIDEO" },
    include: {
      muxVideo: true,
      externalVideo: true,
      cover: { select: { url: true, altText: true } },
    },
  });

  if (!content) notFound();

  const mux = content.muxVideo;
  const ext = content.externalVideo;
  const muxBadge = mux ? (MUX_STATUS_BADGE[mux.status] ?? { label: mux.status, variant: "secondary" as const }) : null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/videos"
            className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
            aria-label="Back to videos"
          >
            <ArrowLeftIcon className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink">{content.title}</h1>
            <p className="mt-0.5 text-sm text-muted font-mono">/explore/{content.slug}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={`/admin/content/${content.id}`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Edit Content
          </Link>
          <DeleteVideoButton contentId={content.id} />
        </div>
      </div>

      {/* Video preview */}
      <div className="overflow-hidden rounded-xl border border-line bg-black shadow-sm">
        <VideoPlayer
          muxPlaybackId={mux?.playbackId}
          youtubeVideoId={ext?.providerVideoId}
          isShort={ext?.isShort}
          posterUrl={content.cover?.url}
          title={content.title}
          aspectRatio={ext?.isShort ? "9/16" : "16/9"}
        />
      </div>

      {/* Properties */}
      <div className="rounded-xl border border-line bg-surface shadow-sm">
        <div className="border-b border-line px-6 py-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Properties</h2>
        </div>
        <div className="grid grid-cols-1 gap-x-8 gap-y-6 p-6 sm:grid-cols-2">
          {/* Mux details */}
          {mux && (
            <>
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-muted">Source</p>
                <p className="text-sm text-ink">Mux</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-muted">Status</p>
                {muxBadge && <Badge variant={muxBadge.variant}>{muxBadge.label}</Badge>}
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-muted">Playback ID</p>
                <div className="flex items-center gap-2">
                  <code className="rounded bg-surface-muted px-2 py-1 font-mono text-xs text-ink truncate max-w-[200px]">
                    {mux.playbackId ?? "Pending"}
                  </code>
                  {mux.playbackId && <CopyButton text={mux.playbackId} label="Copy" />}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-muted">Duration</p>
                <p className="text-sm text-ink">{formatDuration(mux.durationSeconds)}</p>
              </div>
              {mux.playbackId && (
                <div className="space-y-1 sm:col-span-2">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted">HLS Streaming URL</p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 truncate rounded bg-surface-muted px-2 py-1 font-mono text-xs text-ink">
                      https://stream.mux.com/{mux.playbackId}.m3u8
                    </code>
                    <CopyButton text={`https://stream.mux.com/${mux.playbackId}.m3u8`} label="Copy" />
                  </div>
                </div>
              )}
            </>
          )}

          {/* YouTube details */}
          {ext && (
            <>
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-muted">Source</p>
                <p className="text-sm text-ink">YouTube{ext.isShort ? " (Short)" : ""}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-muted">Video ID</p>
                <div className="flex items-center gap-2">
                  <code className="rounded bg-surface-muted px-2 py-1 font-mono text-xs text-ink">
                    {ext.providerVideoId}
                  </code>
                  <CopyButton text={ext.providerVideoId} label="Copy" />
                </div>
              </div>
              <div className="space-y-1 sm:col-span-2">
                <p className="text-xs font-medium uppercase tracking-wider text-muted">YouTube URL</p>
                <a
                  href={ext.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-brand hover:underline break-all"
                >
                  {ext.sourceUrl}
                </a>
              </div>
            </>
          )}

          {/* Common */}
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted">Content Status</p>
            <Badge variant="secondary">{content.status}</Badge>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted">Created</p>
            <p className="text-sm text-ink">{new Date(content.createdAt).toLocaleString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
