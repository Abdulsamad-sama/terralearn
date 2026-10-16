import { z } from "zod";
import { parseYouTubeUrl } from "@/lib/video/youtube-shared";

export const youtubeUrlSchema = z
  .string()
  .min(1, "YouTube URL or ID is required")
  .refine((val) => parseYouTubeUrl(val) !== null, {
    message: "Must be a valid YouTube video URL or ID (watch, share, shorts, or embed)",
  });

export const externalVideoInputSchema = z.object({
  provider: z.literal("YOUTUBE").default("YOUTUBE"),
  sourceUrl: z.string().url("Must be a valid URL"),
  providerVideoId: z
    .string()
    .min(1, "Video ID is required")
    .regex(/^[a-zA-Z0-9_-]{11}$/, "Invalid YouTube video ID format"),
  isShort: z.boolean().default(false),
});

export type ExternalVideoInput = z.infer<typeof externalVideoInputSchema>;

export const muxVideoInputSchema = z.object({
  providerAssetId: z.string().min(1, "Asset ID is required"),
  playbackId: z.string().min(1, "Playback ID is required"),
  duration: z.number().nonnegative().optional().nullable(),
  thumbnailUrl: z.string().url().optional().nullable(),
  status: z.enum(["waiting", "preparing", "ready", "errored"]).default("ready"),
});

export type MuxVideoInput = z.infer<typeof muxVideoInputSchema>;

export const fetchYouTubeMetadataSchema = z.object({
  url: youtubeUrlSchema,
  copyThumbnailToR2: z.boolean().default(true),
});

export type FetchYouTubeMetadataInput = z.infer<typeof fetchYouTubeMetadataSchema>;
