import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { generateUploadUrl } from "@/lib/r2";
import { env } from "@/lib/env";
import { z } from "zod";

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
];

const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const querySchema = z.object({
  key: z.string().min(1),
  contentType: z.enum(ALLOWED_MIME_TYPES as [string, ...string[]]),
  size: z.coerce.number().int().positive().max(MAX_SIZE_BYTES),
});

/**
 * GET /api/admin/r2-upload-proxy?key=...&contentType=...&size=...
 *
 * Returns a presigned PUT URL for direct browser-to-R2 upload.
 * Kept as a GET so the browser never proxies the binary payload through Next.js,
 * but we still gate it behind authentication.
 */
export async function GET(request: NextRequest) {
  // Auth check
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = querySchema.safeParse({
    key: searchParams.get("key"),
    contentType: searchParams.get("contentType"),
    size: searchParams.get("size"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid parameters", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const url = await generateUploadUrl(parsed.data.key, parsed.data.contentType);
    return NextResponse.json({ url });
  } catch (err) {
    console.error("[r2-upload-proxy] Error generating presigned URL:", err);
    return NextResponse.json(
      { error: "Failed to generate upload URL" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/r2-upload-proxy
 *
 * Server-side proxy for uploading files to R2.
 * Used as a CORS workaround in environments where the browser cannot
 * directly PUT to the R2 presigned URL (e.g. dev, missing CORS config).
 *
 * Body: FormData with "file" (File) and "key" (string) and "contentType" (string).
 *
 * Note: Limited to ~4.5 MB by the Vercel serverless runtime limit.
 * For production, configure R2 bucket CORS to allow direct browser uploads.
 */
export async function POST(request: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const file = formData.get("file");
  const key = formData.get("key");
  const contentType = formData.get("contentType");

  if (
    !(file instanceof File) ||
    typeof key !== "string" ||
    typeof contentType !== "string" ||
    !ALLOWED_MIME_TYPES.includes(contentType)
  ) {
    return NextResponse.json({ error: "Invalid upload parameters" }, { status: 400 });
  }

  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json({ error: "File too large" }, { status: 413 });
  }

  try {
    const presignedUrl = await generateUploadUrl(key, contentType);
    const arrayBuffer = await file.arrayBuffer();

    const r2Res = await fetch(presignedUrl, {
      method: "PUT",
      body: arrayBuffer,
      headers: { "Content-Type": contentType },
    });

    if (!r2Res.ok) {
      const errText = await r2Res.text().catch(() => "");
      console.error("[r2-upload-proxy] R2 PUT failed:", r2Res.status, errText);
      return NextResponse.json({ error: "R2 upload failed" }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[r2-upload-proxy] Error:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
