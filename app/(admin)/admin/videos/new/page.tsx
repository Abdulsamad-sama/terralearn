"use client";

import { useState, useEffect, useRef } from "react";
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
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);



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

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !uploadData) return;

    setStatus("uploading");
    
    const xhr = new XMLHttpRequest();
    
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percentComplete = Math.round((event.loaded / event.total) * 100);
        setProgress(percentComplete);
      }
    };

    xhr.onload = async () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        await handleUploadSuccess();
      } else {
        setError("Upload failed. Please try again.");
        setStatus("idle");
      }
    };

    xhr.onerror = () => {
      setError("Network error occurred during upload.");
      setStatus("idle");
    };

    xhr.open("PUT", uploadData.url, true);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.send(file);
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
              <input
                type="file"
                accept="video/*"
                ref={fileInputRef}
                onChange={handleFileChange}
                disabled={status === "uploading"}
                className="block w-full text-sm text-gray-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-md file:border-0
                  file:text-sm file:font-semibold
                  file:bg-teal-50 file:text-teal-700
                  hover:file:bg-teal-100
                  cursor-pointer
                "
              />
              {status === "uploading" && (
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Uploading...</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div className="bg-teal-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                  </div>
                </div>
              )}
              {status === "idle" && (
                <p className="text-sm text-gray-500 mt-4">
                  Select a local video file to upload directly to Mux. Once processing is complete, you can copy the streaming URL.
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
            <p className="text-gray-500 mb-6">Your video has been uploaded and is now being processed.</p>
            
            <div className="bg-gray-50 p-4 rounded-lg text-left max-w-sm mx-auto mb-6">
              <p className="text-sm font-medium text-gray-900 mb-2">Next steps:</p>
              <ul className="text-sm text-gray-600 space-y-1 list-disc pl-4">
                <li>Go to the Video Details page</li>
                <li>Wait a moment for Mux to process</li>
                <li>Copy the Playback ID or Streaming URL</li>
                <li>Paste it into your content editor</li>
              </ul>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center">
              <Link href={`/admin/videos/${uploadData?.videoId}`} className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700 font-medium text-sm flex items-center justify-center">
                Go to Video Details
              </Link>
              <button onClick={() => window.location.reload()} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-50 font-medium text-sm">
                Upload Another
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
