import { describe, it, expect } from "vitest";
import {
  verifyMagicBytes,
  requestUploadUrlSchema,
  finalizeMediaSchema,
  MEDIA_LIMITS,
} from "../media";

describe("Media Validation & Magic Byte Sniffing", () => {
  describe("verifyMagicBytes", () => {
    it("recognizes valid JPEG header", () => {
      const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
      expect(verifyMagicBytes(bytes, "image/jpeg")).toBe(true);
      expect(verifyMagicBytes(bytes, "image/png")).toBe(false);
    });

    it("recognizes valid PNG header", () => {
      const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      expect(verifyMagicBytes(bytes, "image/png")).toBe(true);
      expect(verifyMagicBytes(bytes, "image/jpeg")).toBe(false);
    });

    it("recognizes valid GIF87a and GIF89a headers", () => {
      const gif87 = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x37, 0x61]);
      const gif89 = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]);
      expect(verifyMagicBytes(gif87, "image/gif")).toBe(true);
      expect(verifyMagicBytes(gif89, "image/gif")).toBe(true);
    });

    it("recognizes valid WebP header", () => {
      const webp = new Uint8Array([
        0x52, 0x49, 0x46, 0x46, // RIFF
        0x20, 0x00, 0x00, 0x00, // file size
        0x57, 0x45, 0x42, 0x50, // WEBP
      ]);
      expect(verifyMagicBytes(webp, "image/webp")).toBe(true);
      expect(verifyMagicBytes(webp, "image/png")).toBe(false);
    });

    it("recognizes valid PDF header", () => {
      const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x35]);
      expect(verifyMagicBytes(pdf, "application/pdf")).toBe(true);
      expect(verifyMagicBytes(pdf, "image/jpeg")).toBe(false);
    });

    it("rejects invalid, truncated, or spoofed file headers", () => {
      const textBytes = new TextEncoder().encode("Not an image at all!");
      expect(verifyMagicBytes(textBytes, "image/jpeg")).toBe(false);
      expect(verifyMagicBytes(textBytes, "image/png")).toBe(false);
      expect(verifyMagicBytes(textBytes, "application/pdf")).toBe(false);

      const tiny = new Uint8Array([0xff, 0xd8]);
      expect(verifyMagicBytes(tiny, "image/jpeg")).toBe(false);
    });
  });

  describe("requestUploadUrlSchema", () => {
    it("allows valid image within 5MB limit", () => {
      const result = requestUploadUrlSchema.safeParse({
        filename: "test.jpg",
        mimeType: "image/jpeg",
        size: 2 * 1024 * 1024,
      });
      expect(result.success).toBe(true);
    });

    it("rejects image exceeding 5MB limit", () => {
      const result = requestUploadUrlSchema.safeParse({
        filename: "large.png",
        mimeType: "image/png",
        size: MEDIA_LIMITS.maxImageSizeBytes + 1,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain("maximum allowed size");
      }
    });

    it("allows PDF within 10MB limit and rejects exceeding 10MB", () => {
      const valid = requestUploadUrlSchema.safeParse({
        filename: "report.pdf",
        mimeType: "application/pdf",
        size: 8 * 1024 * 1024,
      });
      expect(valid.success).toBe(true);

      const tooLarge = requestUploadUrlSchema.safeParse({
        filename: "huge.pdf",
        mimeType: "application/pdf",
        size: MEDIA_LIMITS.maxDocSizeBytes + 100,
      });
      expect(tooLarge.success).toBe(false);
    });

    it("rejects unsupported MIME types", () => {
      const result = requestUploadUrlSchema.safeParse({
        filename: "script.js",
        mimeType: "text/javascript",
        size: 500,
      });
      expect(result.success).toBe(false);
    });
  });

  describe("finalizeMediaSchema", () => {
    it("enforces alt text for images", () => {
      const missingAlt = finalizeMediaSchema.safeParse({
        storageKey: "media/2026/10/abc.jpg",
        filename: "abc.jpg",
        mimeType: "image/jpeg",
        size: 1000,
        altText: "",
      });
      expect(missingAlt.success).toBe(false);
      if (!missingAlt.error) throw new Error("Expected validation error");
      expect(missingAlt.error.issues[0]?.message).toContain("Alt text is required for images");

      const withAlt = finalizeMediaSchema.safeParse({
        storageKey: "media/2026/10/abc.jpg",
        filename: "abc.jpg",
        mimeType: "image/jpeg",
        size: 1000,
        altText: "Children planting trees in Lagos school garden",
      });
      expect(withAlt.success).toBe(true);
    });

    it("allows documents without alt text", () => {
      const result = finalizeMediaSchema.safeParse({
        storageKey: "media/2026/10/curriculum.pdf",
        filename: "curriculum.pdf",
        mimeType: "application/pdf",
        size: 50000,
        altText: null,
      });
      expect(result.success).toBe(true);
    });
  });
});
