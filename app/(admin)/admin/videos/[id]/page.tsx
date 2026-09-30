import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import MuxPlayer from "@mux/mux-player-react";
import { Badge } from "@/components/ui/badge";
import { EditTitleForm } from "./edit-title-form";
import { CopyButton } from "./copy-button";
import { DeleteVideoButton } from "./delete-video-button";

export default async function VideoDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const video = await prisma.video.findUnique({
    where: { id: resolvedParams.id },
  });

  if (!video) {
    notFound();
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "ready": return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Ready</Badge>;
      case "errored": return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Errored</Badge>;
      case "processing":
      case "preparing":
      case "uploading": 
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200 capitalize">{status}</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/admin/videos" className="text-gray-500 hover:text-gray-900">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Video Details</h1>
            <p className="text-gray-500 mt-1">Manage video properties and preview.</p>
          </div>
        </div>
        <DeleteVideoButton videoId={video.id} />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
        {video.muxPlaybackId ? (
          <div className="aspect-video bg-black w-full relative">
            <MuxPlayer
              playbackId={video.muxPlaybackId}
              metadata={{ video_title: video.title }}
              style={{ width: "100%", height: "100%" }}
            />
          </div>
        ) : (
          <div className="aspect-video bg-gray-100 w-full flex items-center justify-center flex-col text-gray-500">
            <svg className="w-12 h-12 mb-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            <p>Preview not available</p>
            <p className="text-sm mt-2">Status: {video.status}</p>
          </div>
        )}

        <div className="p-4 md:p-8 space-y-8">
          <div>
            <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Properties</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
              <div className="space-y-1">
                <p className="text-sm text-gray-500 font-medium">Title</p>
                <EditTitleForm videoId={video.id} initialTitle={video.title} />
              </div>
              
              <div className="space-y-1">
                <p className="text-sm text-gray-500 font-medium">Status</p>
                <div>{getStatusBadge(video.status)}</div>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-gray-500 font-medium">Playback ID</p>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-mono bg-gray-50 px-2 py-1 rounded inline-block truncate max-w-[200px]">
                    {video.muxPlaybackId || "N/A"}
                  </p>
                  {video.muxPlaybackId && (
                    <CopyButton text={video.muxPlaybackId} label="Copy ID" />
                  )}
                </div>
              </div>

              <div className="space-y-1 md:col-span-2">
                <p className="text-sm text-gray-500 font-medium">Streaming URL (For Content)</p>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-mono bg-gray-50 px-2 py-1 rounded flex-1 truncate">
                    {video.muxPlaybackId ? `https://stream.mux.com/${video.muxPlaybackId}.m3u8` : "Processing... check back soon."}
                  </p>
                  {video.muxPlaybackId && (
                    <CopyButton text={`https://stream.mux.com/${video.muxPlaybackId}.m3u8`} label="Copy URL" />
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-gray-500 font-medium">Asset ID</p>
                <p className="text-sm font-mono bg-gray-50 px-2 py-1 rounded inline-block">
                  {video.muxAssetId || "N/A"}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-gray-500 font-medium">Duration</p>
                <p className="text-sm">
                  {video.durationSeconds ? `${Math.round(video.durationSeconds)} seconds` : "N/A"}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-gray-500 font-medium">Date Uploaded</p>
                <p className="text-sm">
                  {new Date(video.createdAt).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
