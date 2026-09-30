"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteVideo } from "../actions";
import { Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function DeleteVideoButton({ videoId }: { videoId: string }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this video? This cannot be undone.")) {
      return;
    }

    setIsDeleting(true);
    const result = await deleteVideo(videoId);

    if (result.success) {
      toast.success("Video deleted successfully");
      router.push("/admin/videos");
      router.refresh();
    } else {
      toast.error(result.error || "Failed to delete video");
      setIsDeleting(false);
    }
  };

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="inline-flex items-center gap-2 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700 px-3 py-1.5 rounded text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      title="Delete Video"
    >
      {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
      Delete
    </button>
  );
}
