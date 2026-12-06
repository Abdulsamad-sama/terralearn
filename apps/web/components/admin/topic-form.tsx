"use client";

import Link from "next/link";
import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Loader2, ImageIcon, ArrowUp, ArrowDown, Trash2, Video } from "lucide-react";
import { saveTopicAction } from "@/app/(admin)/_legacy/admin/topics/actions";
import { MediaPicker } from "@/components/admin/media-picker";
import type { MediaPickerValue } from "@/components/admin/media-picker";
import { VideoPicker } from "@/components/admin/video-picker";
import type { VideoPickerItem } from "@/app/(admin)/_legacy/admin/videos/actions";
import type { TopicWithVideos } from "@/lib/repositories/topic.repository";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface AssignedVideo {
  contentId: string;
  title: string;
  thumbnailUrl: string | null;
  status: string;
  isYouTube: boolean;
  isShort: boolean;
  sortOrder: number;
}

export interface Props {
  initialData?: TopicWithVideos | null;
  topicId?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function TopicForm({ initialData, topicId }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  // Cover media
  const [cover, setCover] = useState<MediaPickerValue | null>(
    initialData?.cover
      ? {
          id: initialData.cover.id,
          url: initialData.cover.url,
          altText: initialData.cover.altText ?? null,
          filename: "",
        }
      : null
  );

  // Assigned videos (ordered)
  const [videos, setVideos] = useState<AssignedVideo[]>(() => {
    if (!initialData?.contents) return [];
    return initialData.contents
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((ct, i) => {
        const c = ct.content;
        const ytThumb = c.externalVideo?.providerVideoId
          ? `https://img.youtube.com/vi/${c.externalVideo.providerVideoId}/hqdefault.jpg`
          : null;
        return {
          contentId: c.id,
          title: c.title,
          thumbnailUrl: c.muxVideo?.thumbnailUrl ?? ytThumb,
          status: c.status,
          isYouTube: !!c.externalVideo,
          isShort: c.externalVideo?.isShort ?? false,
          sortOrder: i,
        };
      });
  });

  // ---------------------------------------------------------------------------
  // Video ordering helpers
  // ---------------------------------------------------------------------------

  const moveVideo = useCallback((index: number, direction: "up" | "down") => {
    setVideos((prev) => {
      const next = [...prev];
      const swapIndex = direction === "up" ? index - 1 : index + 1;
      if (swapIndex < 0 || swapIndex >= next.length) return prev;
      // Safe swap — both indices are known to be valid
      const a = next[index];
      const b = next[swapIndex];
      if (!a || !b) return prev;
      next[index] = { ...b, sortOrder: index };
      next[swapIndex] = { ...a, sortOrder: swapIndex };
      return next;
    });
  }, []);

  const removeVideo = useCallback((contentId: string) => {
    setVideos((prev) =>
      prev
        .filter((v) => v.contentId !== contentId)
        .map((v, i) => ({ ...v, sortOrder: i }))
    );
  }, []);

  const addVideos = useCallback((selected: VideoPickerItem[]) => {
    setVideos((prev) => {
      const existingIds = new Set(prev.map((v) => v.contentId));
      const newVideos: AssignedVideo[] = selected
        .filter((s) => !existingIds.has(s.id))
        .map((s, i) => ({
          contentId: s.id,
          title: s.title,
          thumbnailUrl: s.coverUrl ?? null,
          status: s.status,
          isYouTube: s.sourceType === "YOUTUBE",
          isShort: s.isShort,
          sortOrder: prev.length + i,
        }));
      return [...prev, ...newVideos];
    });
  }, []);

  // ---------------------------------------------------------------------------
  // Submit
  // ---------------------------------------------------------------------------

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFieldErrors({});

    const formData = new FormData(e.currentTarget);

    const topicData = {
      name: formData.get("name") as string,
      slug: formData.get("slug") as string,
      description: (formData.get("description") as string) || null,
      sortOrder: Number(formData.get("sortOrder") ?? 0),
      coverMediaId: cover?.id ?? null,
    };

    const videoAssignments = videos.map((v, i) => ({
      contentId: v.contentId,
      sortOrder: i,
    }));

    const result = await saveTopicAction(topicData, videoAssignments, topicId);

    if (!result.ok) {
      setError(result.error.message);
      if (result.error.fieldErrors) {
        setFieldErrors(result.error.fieldErrors);
      }
      setLoading(false);
      return;
    }

    router.push("/admin/topics");
    router.refresh();
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <form id="topic-form" onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
      {/* Global error */}
      {error && (
        <div role="alert" className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* ── Core Fields ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 shadow-xs space-y-4">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Topic Details</h2>

        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">
            Topic Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="name"
            id="name"
            defaultValue={initialData?.name}
            required
            placeholder="e.g. Climate Change"
            className="form-input mt-1"
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.name[0]}</p>
          )}
          <p className="mt-1 text-xs text-gray-400">
            A short, clear label. Examples: &quot;Biodiversity&quot;, &quot;Air Quality&quot;, &quot;Food Systems&quot;.
          </p>
        </div>

        <div>
          <label htmlFor="slug" className="block text-sm font-medium text-gray-700">
            URL Slug <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="slug"
            id="slug"
            defaultValue={initialData?.slug}
            required
            placeholder="e.g. climate-change"
            className="form-input mt-1"
          />
          {fieldErrors.slug && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.slug[0]}</p>
          )}
          <p className="mt-1 text-xs text-gray-400">
            Lowercase, hyphens only. Used at{" "}
            <code className="text-gray-500">/explore/topics/<strong>your-slug</strong></code>
          </p>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            name="description"
            id="description"
            defaultValue={initialData?.description ?? ""}
            rows={3}
            placeholder="A sentence or two explaining what this topic covers. Shown on the topic filter page."
            className="form-input mt-1"
          />
        </div>

        <div>
          <label htmlFor="sortOrder" className="block text-sm font-medium text-gray-700">
            Display Order
          </label>
          <input
            type="number"
            name="sortOrder"
            id="sortOrder"
            defaultValue={initialData?.sortOrder ?? 0}
            min={0}
            max={9999}
            className="form-input mt-1 w-28"
          />
          <p className="mt-1 text-xs text-gray-400">
            Lower numbers appear first in topic lists and filters.
          </p>
        </div>
      </div>

      {/* ── Cover Image ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 shadow-xs space-y-3">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Cover Image</h2>

        {cover ? (
          <div className="flex items-center gap-4">
            <div className="relative w-24 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
              <Image
                src={cover.url}
                alt={cover.altText ?? "Cover image"}
                fill
                className="object-cover"
                sizes="96px"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-700 font-medium truncate">{cover.altText || "Cover image"}</p>
              <p className="text-xs text-gray-400 truncate">{cover.url}</p>
            </div>
            <div className="flex gap-2">
              <MediaPicker
                value={cover.id}
                onChange={(media) => setCover(media)}
                buttonLabel="Change"
              />
              <button
                type="button"
                onClick={() => setCover(null)}
                className="text-xs text-red-500 hover:text-red-700 px-2 py-1 rounded border border-red-200 hover:border-red-400 transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <div className="w-24 h-16 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
              <ImageIcon className="w-6 h-6 text-gray-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-500">No cover image selected.</p>
              <p className="text-xs text-gray-400">Shown on the topic landing page and filter chips.</p>
            </div>
            <MediaPicker
              value={null}
              onChange={(media) => setCover(media)}
              buttonLabel="Select Image"
            />
          </div>
        )}
      </div>

      {/* ── Video Assignment ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Videos</h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {videos.length === 0
                ? "No videos assigned. Add videos from the library."
                : `${videos.length} video${videos.length === 1 ? "" : "s"} assigned — drag or use arrows to reorder.`}
            </p>
          </div>
          <VideoPicker
            onMultiSelect={addVideos}
            excludeIds={videos.map((v) => v.contentId)}
            buttonLabel="Add Videos"
            modalTitle="Add Videos to Topic"
          />
        </div>

        {videos.length > 0 && (
          <ul className="divide-y divide-gray-100 border border-gray-100 rounded-lg overflow-hidden">
            {videos.map((video, index) => (
              <li
                key={video.contentId}
                className="flex items-center gap-3 px-3 py-2.5 bg-white hover:bg-gray-50 transition-colors"
              >
                {/* Thumbnail */}
                <div className="relative w-16 h-10 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                  {video.thumbnailUrl ? (
                    <Image
                      src={video.thumbnailUrl}
                      alt={video.title}
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Video className="w-4 h-4 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* Title + badges */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{video.title}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${
                        video.isYouTube
                          ? "bg-red-50 text-red-700"
                          : "bg-green-50 text-green-700"
                      }`}
                    >
                      {video.isYouTube ? (video.isShort ? "Short" : "YouTube") : "Mux"}
                    </span>
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${
                        video.status === "PUBLISHED"
                          ? "bg-green-50 text-green-700"
                          : video.status === "DRAFT"
                            ? "bg-gray-100 text-gray-600"
                            : "bg-yellow-50 text-yellow-700"
                      }`}
                    >
                      {video.status === "READY_FOR_REVIEW" ? "Review" : video.status.charAt(0) + video.status.slice(1).toLowerCase()}
                    </span>
                  </div>
                </div>

                {/* Order position */}
                <span className="text-xs text-gray-400 tabular-nums w-6 text-center flex-shrink-0">
                  {index + 1}
                </span>

                {/* Controls */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => moveVideo(index, "up")}
                    disabled={index === 0}
                    aria-label={`Move "${video.title}" up`}
                    className="p-1 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ArrowUp className="w-3.5 h-3.5 text-gray-500" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveVideo(index, "down")}
                    disabled={index === videos.length - 1}
                    aria-label={`Move "${video.title}" down`}
                    className="p-1 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ArrowDown className="w-3.5 h-3.5 text-gray-500" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeVideo(video.contentId)}
                    aria-label={`Remove "${video.title}" from topic`}
                    className="p-1 rounded hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors ml-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {videos.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 text-center border border-dashed border-gray-200 rounded-lg">
            <Video className="w-8 h-8 text-gray-300 mb-2" />
            <p className="text-sm text-gray-500">No videos assigned yet.</p>
            <p className="text-xs text-gray-400 mt-1">
              Use &quot;Add Videos&quot; to assign content from the library.
            </p>
          </div>
        )}
      </div>

      {/* ── Submit ── */}
      <div className="flex justify-end gap-3 pb-6">
        <Link
          href="/admin/topics"
          className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 bg-teal-600 text-white px-5 py-2 rounded-md hover:bg-teal-500 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm transition-colors"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {loading ? "Saving…" : topicId ? "Save Changes" : "Create Topic"}
        </button>
      </div>
    </form>
  );
}
