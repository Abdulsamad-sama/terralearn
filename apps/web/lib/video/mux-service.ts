import "server-only";
import { getMuxClient } from "@/lib/mux";

/**
 * Returns the HLS stream URL for a Mux public playback ID.
 */
export function getMuxPlaybackUrl(playbackId: string): string {
  return `https://stream.mux.com/${playbackId}.m3u8`;
}

/**
 * Verifies the `mux-signature` header on an incoming webhook body.
 * Throws if the signature is absent, malformed, or invalid.
 * Uses the Mux SDK's built-in HMAC verification so there is no manual
 * crypto code to maintain.
 */
export async function verifyMuxWebhookSignature(
  rawBody: string,
  headers: Headers,
  secret: string,
): Promise<void> {
  const client = getMuxClient();
  // The SDK method accepts any object with a get() method.
  await client.webhooks.verifySignature(rawBody, headers, secret);
}

/**
 * Creates a Mux direct-upload URL that the browser can PUT a video file to.
 * Returns the Mux upload ID and the PUT URL.
 */
export async function createMuxDirectUpload(
  corsOrigin: string = "*",
): Promise<{ uploadId: string; uploadUrl: string }> {
  const client = getMuxClient();
  const upload = await client.video.uploads.create({
    new_asset_settings: { playback_policy: ["public"] },
    cors_origin: corsOrigin,
  });
  if (!upload.url) throw new Error("Mux did not return an upload URL.");
  return { uploadId: upload.id, uploadUrl: upload.url };
}

