"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeftIcon, CheckCircle2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { VideoSourceField } from "@/components/admin/video-source-field";
import { saveContentAction } from "@/app/(admin)/_legacy/admin/content/actions";
import { saveExternalVideoAction } from "@/app/(admin)/_legacy/admin/videos/actions";
import type { VideoSource } from "@/components/admin/video-source-field";
import { toast } from "sonner";

export default function NewVideoPage() {
  const [videoSource, setVideoSource] = useState<VideoSource>(null);
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [doneContentId, setDoneContentId] = useState<string | null>(null);

  async function handleSave() {
    if (!title.trim()) {
      toast.error("Please enter a video title.");
      return;
    }
    if (!videoSource) {
      toast.error("Please choose a video source before saving.");
      return;
    }

    setSaving(true);

    try {
      if (videoSource.type === "MUX") {
        // Content row was already created by createMuxUploadAction
        const res = await saveContentAction(
          {
            title: title.trim(),
            slug: `video-${Date.now()}`,
            type: "VIDEO",
            status: "DRAFT",
            featured: false,
          },
          videoSource.contentId
        );
        if (!res.ok) {
          toast.error(res.error.message);
          return;
        }
        setDoneContentId(videoSource.contentId);
        setDone(true);
        toast.success("Video created — processing will begin after upload completes.");
      } else if (videoSource.type === "YOUTUBE") {
        // Create content then link YouTube video
        const contentRes = await saveContentAction({
          title: title.trim(),
          slug: `video-${Date.now()}`,
          type: "VIDEO",
          status: "DRAFT",
          featured: false,
          coverMediaId: videoSource.thumbnailMediaId ?? undefined,
        });
        if (!contentRes.ok) {
          toast.error(contentRes.error.message);
          return;
        }

        const extRes = await saveExternalVideoAction({
          contentId: contentRes.data.id,
          videoId: videoSource.videoId,
          sourceUrl: videoSource.canonicalUrl,
          isShort: videoSource.isShort,
        });
        if (!extRes.ok) {
          toast.error(extRes.error.message);
          return;
        }

        setDoneContentId(contentRes.data.id);
        setDone(true);
        toast.success("YouTube video linked successfully.");
      }
    } finally {
      setSaving(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex flex-col items-center gap-4 rounded-xl border border-line bg-surface p-10 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
            <CheckCircle2Icon className="h-9 w-9 text-success" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-ink">Video Added</h2>
            <p className="mt-1 text-sm text-muted">
              Your video has been saved. You can now edit the full content record to add a description, topics, age range, and SEO metadata.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            {doneContentId && (
              <Link
                href={`/admin/videos/${doneContentId}`}
                className={buttonVariants()}
              >
                Edit Video Details
              </Link>
            )}
            <Button variant="outline" onClick={() => { setDone(false); setVideoSource(null); setTitle(""); }}>
              Add Another Video
            </Button>
            <Link
              href="/admin/videos"
              className={buttonVariants({ variant: "ghost" })}
            >
              Back to Library
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Back nav + header */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin/videos"
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
          aria-label="Back to videos"
        >
          <ArrowLeftIcon className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Add Video</h1>
          <p className="mt-0.5 text-sm text-muted">Upload to Mux or link a YouTube video.</p>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-surface p-6 shadow-sm space-y-6">
        {/* Title */}
        <div>
          <Label htmlFor="video-title">Video Title <span className="text-error">*</span></Label>
          <Input
            id="video-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Why Clean Energy Matters"
            className="mt-1.5"
          />
          <p className="mt-1 text-xs text-muted">
            The headline shown on video cards. You can refine it after saving.
          </p>
        </div>

        {/* Video source */}
        <VideoSourceField
          onSourceResolved={setVideoSource}
        />

        {/* Save */}
        <div className="border-t border-line pt-4 flex justify-end gap-3">
          <Link
            href="/admin/videos"
            className={buttonVariants({ variant: "ghost" })}
          >
            Cancel
          </Link>
          <Button
            onClick={handleSave}
            disabled={saving || !videoSource || !title.trim()}
          >
            {saving ? "Saving…" : "Save Video"}
          </Button>
        </div>
      </div>
    </div>
  );
}
