import "server-only";
import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "@/lib/env";

let r2Client: S3Client | null = null;

export function getR2Client(): S3Client {
  if (!r2Client) {
    r2Client = new S3Client({
      region: "auto",
      endpoint: `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: env.R2_ACCESS_KEY_ID,
        secretAccessKey: env.R2_SECRET_ACCESS_KEY,
      },
    });
  }
  return r2Client;
}

export const r2 = new Proxy({} as S3Client, {
  get(_target, prop, receiver) {
    const client = getR2Client();
    const value = Reflect.get(client as unknown as object, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

/**
 * Generates a presigned PUT URL for direct client-to-R2 upload with a 5-minute expiry.
 */
export async function generateUploadUrl(key: string, contentType: string): Promise<string> {
  const client = getR2Client();
  const command = new PutObjectCommand({
    Bucket: env.R2_BUCKET_NAME,
    Key: key,
    ContentType: contentType,
  });

  return getSignedUrl(client, command, { expiresIn: 300 });
}

/**
 * Deletes an object from Cloudflare R2 bucket.
 */
export async function deleteR2Object(key: string): Promise<void> {
  const command = new DeleteObjectCommand({
    Bucket: env.R2_BUCKET_NAME,
    Key: key,
  });

  await r2.send(command);
}

/**
 * Fetches the initial bytes of an object stored in R2 for server-side file signature (magic byte) sniffing.
 */
export async function fetchR2ObjectBytes(key: string, maxBytes: number = 64): Promise<Uint8Array> {
  const command = new GetObjectCommand({
    Bucket: env.R2_BUCKET_NAME,
    Key: key,
    Range: `bytes=0-${maxBytes - 1}`,
  });

  const response = await r2.send(command);
  if (!response.Body) {
    throw new Error("Empty response body from R2");
  }

  const byteArray = await response.Body.transformToByteArray();
  return byteArray;
}

/**
 * Constructs the public access URL for a given storage key.
 */
export function getPublicMediaUrl(key: string): string {
  const base = env.R2_PUBLIC_URL.replace(/\/+$/, "");
  const cleanKey = key.replace(/^\/+/, "");
  return `${base}/${cleanKey}`;
}
