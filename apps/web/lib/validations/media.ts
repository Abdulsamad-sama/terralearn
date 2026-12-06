import { z } from "zod";

export const MEDIA_LIMITS = {
  maxImageSizeBytes: 5 * 1024 * 1024, // 5 MB
  maxDocSizeBytes: 10 * 1024 * 1024,  // 10 MB
  allowedImageMimes: ["image/jpeg", "image/png", "image/webp", "image/gif"] as const,
  allowedDocMimes: ["application/pdf"] as const,
} as const;

export type AllowedMimeType =
  | (typeof MEDIA_LIMITS.allowedImageMimes)[number]
  | (typeof MEDIA_LIMITS.allowedDocMimes)[number];

export const isAllowedImageMime = (mime: string): mime is (typeof MEDIA_LIMITS.allowedImageMimes)[number] =>
  MEDIA_LIMITS.allowedImageMimes.includes(mime as (typeof MEDIA_LIMITS.allowedImageMimes)[number]);

export const isAllowedDocMime = (mime: string): mime is (typeof MEDIA_LIMITS.allowedDocMimes)[number] =>
  MEDIA_LIMITS.allowedDocMimes.includes(mime as (typeof MEDIA_LIMITS.allowedDocMimes)[number]);

export const isAllowedMime = (mime: string): mime is AllowedMimeType =>
  isAllowedImageMime(mime) || isAllowedDocMime(mime);

/**
 * Validates the magic bytes signature of the initial file bytes against declared MIME type.
 */
export function verifyMagicBytes(bytes: Uint8Array, mimeType: string): boolean {
  if (bytes.length < 4) return false;

  // JPEG: FF D8 FF
  if (mimeType === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (mimeType === "image/png") {
    if (bytes.length < 8) return false;
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  // GIF: GIF87a (47 49 46 38 37 61) or GIF89a (47 49 46 38 39 61)
  if (mimeType === "image/gif") {
    if (bytes.length < 6) return false;
    const isGifHeader = bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38;
    const isVersion = (bytes[4] === 0x37 && bytes[5] === 0x61) || (bytes[4] === 0x39 && bytes[5] === 0x61);
    return isGifHeader && isVersion;
  }

  // WebP: RIFF (52 49 46 46) .... WEBP (57 45 42 50)
  if (mimeType === "image/webp") {
    if (bytes.length < 12) return false;
    const isRiff = bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46;
    const isWebp = bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
    return isRiff && isWebp;
  }

  // PDF: %PDF (25 50 44 46)
  if (mimeType === "application/pdf") {
    return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
  }

  return false;
}

/**
 * Detects the MIME type of a byte buffer based on magic byte signatures.
 */
export function detectMimeFromBytes(bytes: Uint8Array): AllowedMimeType | null {
  for (const mime of [...MEDIA_LIMITS.allowedImageMimes, ...MEDIA_LIMITS.allowedDocMimes]) {
    if (verifyMagicBytes(bytes, mime)) {
      return mime;
    }
  }
  return null;
}

export const requestUploadUrlSchema = z.object({
  filename: z.string().min(1, "Filename is required").max(255).trim(),
  mimeType: z.string().refine(isAllowedMime, {
    message: "Invalid file type. Allowed: JPEG, PNG, WebP, GIF, PDF.",
  }),
  size: z.number().int().positive("File size must be greater than 0"),
}).refine(
  (data) => {
    if (isAllowedImageMime(data.mimeType)) {
      return data.size <= MEDIA_LIMITS.maxImageSizeBytes;
    }
    if (isAllowedDocMime(data.mimeType)) {
      return data.size <= MEDIA_LIMITS.maxDocSizeBytes;
    }
    return false;
  },
  {
    message: "File exceeds maximum allowed size (5MB for images, 10MB for documents).",
    path: ["size"],
  }
);

export const finalizeMediaSchema = z.object({
  storageKey: z.string().min(1, "Storage key is required"),
  filename: z.string().min(1, "Filename is required").max(255).trim(),
  mimeType: z.string().refine(isAllowedMime, { message: "Invalid file type" }),
  size: z.number().int().positive(),
  altText: z.string().max(500).optional().nullable(),
  width: z.number().int().positive().optional().nullable(),
  height: z.number().int().positive().optional().nullable(),
}).refine(
  (data) => {
    if (isAllowedImageMime(data.mimeType)) {
      return Boolean(data.altText && data.altText.trim().length > 0);
    }
    return true;
  },
  {
    message: "Alt text is required for images.",
    path: ["altText"],
  }
);

export const updateAltTextSchema = z.object({
  id: z.string().min(1),
  altText: z.string().min(1, "Alt text is required for images").max(500).trim(),
});
