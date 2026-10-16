"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  getVideoListAction,
  getVideoItemAction,
  type VideoPickerItem,
} from "@/app/(admin)/_legacy/admin/videos/actions";
import {
  VideoIcon,
  SearchIcon,
  CheckIcon,
  Loader2Icon,
  XIcon,
  AlertTriangleIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

export type SelectedVideo = VideoPickerItem;

export interface VideoPickerProps {
  value?: string | null; // contentId (single-select mode)
  onChange?: (contentId: string | null, item: VideoPickerItem | null) => void;
  /** Multi-select mode: called with the newly-selected items when "Add" is confirmed */
  onMultiSelect?: (items: VideoPickerItem[]) => void;
  /** IDs to hide from the list (already-assigned videos) */
  excludeIds?: string[];
  buttonLabel?: string;
  modalTitle?: string;
  className?: string;
  disabled?: boolean;
}

function formatDuration(seconds: number | null | undefined): string {
  if (!seconds) return "";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function VideoPicker({
  value,
  onChange,
  onMultiSelect,
  excludeIds = [],
  buttonLabel = "Select Video",
  modalTitle = "Choose a Video",
  className,
  disabled = false,
}: VideoPickerProps) {
  const isMultiMode = !!onMultiSelect;
  const [open, setOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<VideoPickerItem | null>(null);
  const [multiSelected, setMultiSelected] = useState<Set<string>>(new Set());
  const [loadingInitial, setLoadingInitial] = useState(false);

  // Modal query state
  const [items, setItems] = useState<VideoPickerItem[]>([]);
  const [topics, setTopics] = useState<Array<{ id: string; name: string }>>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopicId, setSelectedTopicId] = useState<string>("");
  const [loadingList, setLoadingList] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync external value changes safely
  const [prevValue, setPrevValue] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    if (!value) {
      setSelectedVideo(null);
      setLoadingInitial(false);
    } else if (selectedVideo?.id !== value) {
      setLoadingInitial(true);
    }
  }

  // Load initial video details if value is provided
  useEffect(() => {
    if (!value || selectedVideo?.id === value) return;

    let active = true;

    getVideoItemAction(value)
      .then((res) => {
        if (!active) return;
        if (res.ok) {
          setSelectedVideo(res.data);
        } else {
          setSelectedVideo(null);
        }
      })
      .catch(() => {
        if (active) setSelectedVideo(null);
      })
      .finally(() => {
        if (active) setLoadingInitial(false);
      });

    return () => {
      active = false;
    };
  }, [value, selectedVideo?.id]);

  // Load list when modal opens or filters change
  useEffect(() => {
    if (!open) return;

    let active = true;
    const timer = setTimeout(() => {
      setLoadingList(true);
      setError(null);

      getVideoListAction({
        search: searchQuery.trim() || undefined,
        topicId: selectedTopicId || undefined,
      })
        .then((res) => {
          if (!active) return;
          if (res.ok) {
            // Filter out already-assigned videos in multi-select mode
            const filtered = excludeIds.length
              ? res.data.items.filter((item) => !excludeIds.includes(item.id))
              : res.data.items;
            setItems(filtered);
            setTopics(res.data.topics);
          } else {
            setError(res.error.message);
          }
        })
        .catch(() => {
          if (active) setError("Failed to load video list.");
        })
        .finally(() => {
          if (active) setLoadingList(false);
        });
    }, 100);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [open, searchQuery, selectedTopicId, excludeIds]);

  const handleSelect = (item: VideoPickerItem) => {
    if (isMultiMode) {
      setMultiSelected((prev) => {
        const next = new Set(prev);
        if (next.has(item.id)) {
          next.delete(item.id);
        } else {
          next.add(item.id);
        }
        return next;
      });
      return;
    }
    setSelectedVideo(item);
    onChange?.(item.id, item);
    setOpen(false);
  };

  const handleMultiConfirm = () => {
    const chosen = items.filter((item) => multiSelected.has(item.id));
    onMultiSelect?.(chosen);
    setMultiSelected(new Set());
    setOpen(false);
  };

  const handleClear = () => {
    setSelectedVideo(null);
    onChange?.(null, null);
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) setMultiSelected(new Set());
    setOpen(next);
  };

  return (
    <div className={cn("space-y-3", className)}>
      {/* Single-select: preview card, loading spinner, or trigger button */}
      {!isMultiMode && (
        selectedVideo ? (
          <div className="relative overflow-hidden rounded-xl border border-line bg-surface p-4 shadow-xs">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="relative h-20 w-36 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                {selectedVideo.coverUrl ? (
                  <Image
                    src={selectedVideo.coverUrl}
                    alt={selectedVideo.coverAlt ?? selectedVideo.title}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted">
                    <VideoIcon className="h-6 w-6" />
                  </div>
                )}
                {selectedVideo.durationSeconds && (
                  <span className="absolute bottom-1 right-1 rounded bg-black/75 px-1 py-0.5 font-mono text-[10px] text-white">
                    {formatDuration(selectedVideo.durationSeconds)}
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-medium text-ink truncate text-sm">
                    {selectedVideo.title}
                  </h4>
                  {selectedVideo.status === "PUBLISHED" ? (
                    <Badge variant="success">Published</Badge>
                  ) : (
                    <Badge variant="warning">Draft / Unpublished</Badge>
                  )}
                  {selectedVideo.sourceType === "YOUTUBE" && (
                    <Badge variant="secondary" className="gap-1">
                      <YoutubeIcon className="h-3 w-3 text-red-600" />
                      {selectedVideo.isShort ? "Short" : "YouTube"}
                    </Badge>
                  )}
                  {selectedVideo.sourceType === "MUX" && (
                    <Badge variant="secondary">Mux HLS</Badge>
                  )}
                </div>

                <p className="font-mono text-xs text-muted truncate">
                  slug: {selectedVideo.slug}
                </p>

                {selectedVideo.topics.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {selectedVideo.topics.map((t) => (
                      <span
                        key={t.id}
                        className="rounded-full bg-soft px-2 py-0.5 text-[10px] font-medium text-ink"
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setOpen(true)}
                  disabled={disabled}
                >
                  Change
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleClear}
                  disabled={disabled}
                  aria-label="Remove video selection"
                >
                  <XIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Warning if selected video is not published */}
            {selectedVideo.status !== "PUBLISHED" && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
                <AlertTriangleIcon className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  <strong>Warning:</strong> This video is currently <em>{selectedVideo.status.toLowerCase()}</em>. It will not be viewable to public learners until published.
                </span>
              </div>
            )}
          </div>
        ) : loadingInitial ? (
          <div className="flex h-20 items-center justify-center rounded-xl border border-dashed border-line bg-surface-muted/50 text-xs text-muted">
            <Loader2Icon className="mr-2 h-4 w-4 animate-spin text-green" />
            Loading video details...
          </div>
        ) : (
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(true)}
            disabled={disabled}
            className="gap-2"
          >
            <VideoIcon className="h-4 w-4 text-green" />
            {buttonLabel}
          </Button>
        )
      )}

      {/* Multi-select mode: just the trigger button */}
      {isMultiMode && (
        <Button
          type="button"
          variant="outline"
          onClick={() => setOpen(true)}
          disabled={disabled}
          className="gap-2"
        >
          <VideoIcon className="h-4 w-4 text-green" />
          {buttonLabel}
        </Button>
      )}


      {/* Modal Dialog */}
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="p-5 pb-3 border-b border-line">
            <DialogTitle className="text-lg font-heading text-ink">
              {modalTitle}
            </DialogTitle>
          </DialogHeader>

          {/* Search and Topic Filters */}
          <div className="p-4 bg-surface-muted border-b border-line space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted pointer-events-none" />
                <Input
                  type="text"
                  placeholder="Search videos by title..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 bg-surface"
                />
              </div>

              {topics.length > 0 && (
                <div className="w-full sm:w-56">
                  <select
                    value={selectedTopicId}
                    onChange={(e) => setSelectedTopicId(e.target.value)}
                    className="w-full h-9 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-ink outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    <option value="">All Topics</option>
                    {topics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Video List Body */}
          <div className="flex-1 overflow-y-auto p-4">
            {loadingList ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-muted">
                <Loader2Icon className="h-6 w-6 animate-spin text-green" />
                <p className="text-xs">Finding videos...</p>
              </div>
            ) : error ? (
              <div className="py-12 text-center text-xs text-destructive">
                {error}
              </div>
            ) : items.length === 0 ? (
              <div className="py-12 text-center text-muted space-y-2">
                <VideoIcon className="mx-auto h-8 w-8 text-muted/50" />
                <p className="text-sm font-medium text-ink">No videos found</p>
                <p className="text-xs text-muted">
                  {searchQuery || selectedTopicId
                    ? "Try adjusting your search or topic filter."
                    : excludeIds.length > 0
                      ? "All videos are already assigned to this topic."
                      : "Create or upload videos in the Videos section first."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {items.map((item) => {
                  const isSelected = isMultiMode
                    ? multiSelected.has(item.id)
                    : selectedVideo?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item)}
                      className={cn(
                        "group flex flex-col text-left overflow-hidden rounded-xl border bg-surface p-2.5 transition-all text-xs",
                        isSelected
                          ? "border-green ring-2 ring-green/20"
                          : "border-line hover:border-border hover:shadow-xs"
                      )}
                    >
                      <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-surface-muted mb-2">
                        {item.coverUrl ? (
                          <Image
                            src={item.coverUrl}
                            alt={item.coverAlt ?? item.title}
                            fill
                            unoptimized
                            className="object-cover transition-transform group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-muted">
                            <VideoIcon className="h-6 w-6" />
                          </div>
                        )}
                        {item.durationSeconds && (
                          <span className="absolute bottom-1 right-1 rounded bg-black/75 px-1 py-0.5 font-mono text-[9px] text-white">
                            {formatDuration(item.durationSeconds)}
                          </span>
                        )}
                        {isSelected && (
                          <div className="absolute inset-0 bg-green/20 flex items-center justify-center">
                            <div className="rounded-full bg-green p-1 text-white shadow-xs">
                              <CheckIcon className="h-4 w-4" />
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex-1 space-y-1">
                        <p className="font-medium text-ink line-clamp-2 leading-snug">
                          {item.title}
                        </p>

                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          {item.status === "PUBLISHED" ? (
                            <Badge variant="success" className="text-[10px] py-0 h-4">
                              Published
                            </Badge>
                          ) : (
                            <Badge variant="warning" className="text-[10px] py-0 h-4">
                              {item.status}
                            </Badge>
                          )}

                          {item.sourceType === "YOUTUBE" && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] text-muted">
                              <YoutubeIcon className="h-2.5 w-2.5 text-red-600" />
                              {item.isShort ? "Short" : "YouTube"}
                            </span>
                          )}
                          {item.sourceType === "MUX" && (
                            <span className="text-[10px] text-muted">Mux</span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Multi-select confirm footer */}
          {isMultiMode && (
            <div className="border-t border-line bg-surface-muted px-5 py-3 flex items-center justify-between gap-3">
              <p className="text-xs text-muted">
                {multiSelected.size === 0
                  ? "Click videos to select them."
                  : `${multiSelected.size} video${multiSelected.size === 1 ? "" : "s"} selected.`}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleMultiConfirm}
                  disabled={multiSelected.size === 0}
                  className="gap-1.5"
                >
                  <CheckIcon className="h-3.5 w-3.5" />
                  Add {multiSelected.size > 0 ? `${multiSelected.size} ` : ""}Video{multiSelected.size === 1 ? "" : "s"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
