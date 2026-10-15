"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus } from "lucide-react";
import { useDocumentInfo } from "@payloadcms/ui";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function FetchVideoThumbnailButton() {
  const { id } = useDocumentInfo();
  const router = useRouter();
  const [isFetching, setIsFetching] = useState(false);

  async function fetchThumbnail() {
    if (id === undefined) return;
    setIsFetching(true);
    try {
      const response = await fetch(`/api/videos/${encodeURIComponent(String(id))}/fetch-thumbnail-again`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) {
        toast.error(response.status === 422 ? "No thumbnail is available yet." : "Could not fetch the thumbnail.");
        return;
      }
      toast.success("Video thumbnail saved to Media.");
      router.refresh();
    } catch {
      toast.error("Could not fetch the thumbnail.");
    } finally {
      setIsFetching(false);
    }
  }

  return (
    <Button type="button" variant="outline" size="sm" onClick={fetchThumbnail} loading={isFetching} loadingLabel="Fetching video thumbnail" disabled={id === undefined}>
      <ImagePlus aria-hidden="true" />
      Fetch thumbnail again
    </Button>
  );
}
