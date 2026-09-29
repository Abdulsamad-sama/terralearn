"use client";

import { useState, useEffect } from "react";
import MuxUploader from "@mux/mux-uploader-react";
import { createDirectUpload, updateVideoTitle } from "@/app/(admin)/admin/videos/actions";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function UploadVideoPage() {
  const [uploadData, setUploadData] = useState<{ url: string; videoId: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "success">("idle");
  const [title, setTitle] = useState("");
  const [uploadPercent, setUploadPercent] = useState(0);

  useEffect(() => {
    async function initUpload() {
      const res = await createDirectUpload();
      if (res.success && res.uploadUrl && res.videoId) {
        setUploadData({ url: res.uploadUrl, videoId: res.videoId });
      } else {
        setError(res.error || "Failed to initialize upload.");
      }
    }
    initUpload();
  }, []);

  const handleUploadSuccess = async () => {
    setStatus("success");
    if (uploadData?.videoId && title) {
      await updateVideoTitle(uploadData.videoId, title);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/videos" className="text-gray-500 hover:text-gray-900">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Upload Video</h1>
          <p className="text-gray-500 mt-1">Upload a video directly from your device to Mux.</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-xs">
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm mb-4">
            {error}
          </div>
        )}

        {!uploadData && !error && (
          <div className="text-gray-500 py-8 text-center animate-pulse">Initializing secure upload connection...</div>
        )}

        {uploadData && status !== "success" && (
          <div className="space-y-6 max-w-md mx-auto">
            <div className="space-y-2">
              <Label htmlFor="title">Video Title</Label>
              <Input 
                id="title"
                placeholder="e.g. Intro to Climate Change"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={status === "uploading"}
              />
              <p className="text-xs text-gray-500">
                You can change this later. Make it descriptive so you can find it when creating content.
              </p>
            </div>

            <div className="border-t border-gray-200 pt-6 mt-6">
              <MuxUploader 
                endpoint={uploadData.url} 
                onSuccess={handleUploadSuccess}
                onUploadStart={() => setStatus("uploading")}
                className="w-full"
              />
              {status === "idle" && (
                <p className="text-sm text-center text-gray-500 mt-4">
                  Select a local video file from your computer or phone to begin uploading directly to Mux.
                </p>
              )}
            </div>
          </div>
        )}

        {status === "success" && (
          <div className="py-12 space-y-4 text-center">
            <div className="w-16 h-16 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mx-auto">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Upload Complete!</h2>
            <p className="text-gray-500">Your video is now being processed by Mux.</p>
            <div className="pt-4 flex gap-4 justify-center">
              <Link href={`/admin/videos/${uploadData?.videoId}`} className="bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 font-medium text-sm">
                View Video Details
              </Link>
              <button onClick={() => window.location.reload()} className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-500 font-medium text-sm">
                Upload Another
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
