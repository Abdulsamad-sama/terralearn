import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/_legacy/auth-check";
import { buttonVariants } from "@/components/ui/button-variants";
import { Badge } from "@/components/ui/badge";
import {
  PlusIcon,
  PlayCircleIcon,
  VideoIcon,
  ClockIcon,
} from "lucide-react";

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

export const metadata = {
  title: "Video Library | TerraLearn CMS",
  description: "Manage all published and draft video content.",
};

const STATUS_BADGE: Record<
  string,
  { label: string; variant: "default" | "success" | "warning" | "destructive" | "secondary" }
> = {
  READY: { label: "Ready", variant: "success" },
  PUBLISHED: { label: "Published", variant: "success" },
  PREPARING: { label: "Preparing", variant: "warning" },
  PROCESSING: { label: "Processing", variant: "warning" },
  UPLOADING: { label: "Uploading", variant: "warning" },
  DRAFT: { label: "Draft", variant: "secondary" },
  ERRORED: { label: "Error", variant: "destructive" },
};

function formatDuration(seconds: number | null | undefined): string {
  if (!seconds) return "—";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default async function AdminVideosPage() {
  await requireRole("ADMIN", "EDITOR");

  const contents = await prisma.content.findMany({
    where: { type: "VIDEO" },
    include: {
      muxVideo: true,
      externalVideo: true,
      cover: { select: { url: true, altText: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Video Library</h1>
          <p className="mt-1 text-sm text-muted">
            {contents.length} video{contents.length !== 1 ? "s" : ""} — Mux and YouTube
          </p>
        </div>
        <Link href="/admin/videos/new" className={buttonVariants()}>
          <PlusIcon className="mr-2 h-4 w-4" />
          Add Video
        </Link>
      </div>

      {/* Table */}
      {contents.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-line py-20 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-muted">
            <PlayCircleIcon className="h-7 w-7 text-muted" />
          </div>
          <div>
            <p className="font-semibold text-ink">No videos yet</p>
            <p className="mt-1 text-sm text-muted">
              Upload a video to Mux or link a YouTube video to get started.
            </p>
          </div>
          <Link href="/admin/videos/new" className={buttonVariants({ variant: "outline" })}>
            <PlusIcon className="mr-2 h-4 w-4" /> Add first video
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-line">
              <thead>
                <tr className="bg-surface-muted">
                  <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted">
                    Title
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted">
                    Source
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted">
                    Status
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-muted">
                    <ClockIcon className="inline h-3.5 w-3.5" /> Duration
                  </th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-muted">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {contents.map((content) => {
                  const mux = content.muxVideo;
                  const ext = content.externalVideo;
                  const statusKey = mux
                    ? mux.status
                    : content.status;
                  const badge = STATUS_BADGE[statusKey] ?? { label: statusKey, variant: "secondary" as const };

                  return (
                    <tr key={content.id} className="transition-colors hover:bg-surface-muted/50">
                      {/* Title & Thumbnail */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-20 shrink-0 overflow-hidden rounded-md bg-surface-muted">
                            {content.cover?.url ? (
                              <Image
                                src={content.cover.url}
                                alt={content.cover.altText ?? content.title}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-muted">
                                <VideoIcon className="h-5 w-5" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-ink">{content.title}</p>
                            <p className="mt-0.5 truncate font-mono text-xs text-muted">
                              /explore/{content.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Source indicator */}
                      <td className="px-5 py-4">
                        {mux ? (
                          <span className="inline-flex items-center gap-1.5 text-sm text-ink">
                            <VideoIcon className="h-4 w-4 text-muted" />
                            <span className="text-xs text-muted font-mono truncate max-w-[120px]">
                              {mux.playbackId ?? mux.providerUploadId ?? "—"}
                            </span>
                          </span>
                        ) : ext ? (
                          <span className="inline-flex items-center gap-1.5 text-sm text-ink">
                            <YoutubeIcon className="h-4 w-4 text-red-500" />
                            <span className="text-xs text-muted font-mono">{ext.providerVideoId}</span>
                            {ext.isShort && (
                              <span className="rounded-full bg-brand/10 px-1.5 py-0.5 text-[10px] font-medium text-brand">
                                Short
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="text-sm text-muted">No source</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </td>

                      {/* Duration */}
                      <td className="px-5 py-4 text-sm text-muted">
                        {formatDuration(mux?.durationSeconds)}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/admin/videos/${content.id}`}
                          className={buttonVariants({ variant: "ghost", size: "sm" })}
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
