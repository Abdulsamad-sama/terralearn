import "server-only";
import Mux from "@mux/mux-node";
import { env } from "@/lib/env";

let muxInstance: Mux | null = null;

export function getMuxClient(): Mux {
  if (!muxInstance) {
    muxInstance = new Mux({
      tokenId: env.MUX_TOKEN_ID,
      tokenSecret: env.MUX_TOKEN_SECRET,
    });
  }
  return muxInstance;
}

export const mux = new Proxy({} as Mux, {
  get(_target, prop, receiver) {
    const client = getMuxClient();
    const value = Reflect.get(client as unknown as object, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

/**
 * Creates a direct upload URL for uploading videos directly from the browser to Mux.
 * Sets public playback policy.
 */
export async function createMuxDirectUpload(corsOrigin: string = "*"): Promise<{
  uploadId: string;
  uploadUrl: string;
}> {
  const client = getMuxClient();
  const upload = await client.video.uploads.create({
    new_asset_settings: {
      playback_policy: ["public"],
    },
    cors_origin: corsOrigin,
  });

  if (!upload.url) {
    throw new Error("Failed to create direct upload URL with Mux");
  }

  return {
    uploadId: upload.id,
    uploadUrl: upload.url,
  };
}

/**
 * Retrieves Mux asset details by asset ID.
 */
export async function getMuxAsset(assetId: string) {
  const client = getMuxClient();
  return client.video.assets.retrieve(assetId);
}
