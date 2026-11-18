import { describe, expect, it } from "vitest";
import {
  createPagePreviewToken,
  verifyPagePreviewToken,
  PREVIEW_TOKEN_LIFETIME_SECONDS,
} from "@/lib/page-preview";

const secret = "test-only-preview-secret-with-at-least-32-characters";

describe("signed page preview tokens", () => {
  it("round-trips the slug and authenticated user ID", () => {
    const token = createPagePreviewToken("about", 42, secret);
    expect(verifyPagePreviewToken(token, secret)).toMatchObject({ slug: "about", userId: 42 });
  });

  it("remains valid after waiting 3 minutes (180 seconds)", () => {
    expect(PREVIEW_TOKEN_LIFETIME_SECONDS).toBeGreaterThanOrEqual(180);
    const token = createPagePreviewToken("about", 42, secret);
    const verified = verifyPagePreviewToken(token, secret);
    expect(verified).not.toBeNull();
    const now = Math.floor(Date.now() / 1000);
    expect(verified!.expiresAt - now).toBeGreaterThan(180);
  });

  it("rejects expired tokens", () => {
    // Mint token with negative lifetime (-1s)
    const expiredToken = createPagePreviewToken("about", 42, secret, -1);
    expect(verifyPagePreviewToken(expiredToken, secret)).toBeNull();
  });

  it("rejects tampering, another secret and malformed tokens", () => {
    const token = createPagePreviewToken("about", 42, secret);
    expect(verifyPagePreviewToken(`${token}x`, secret)).toBeNull();
    expect(verifyPagePreviewToken(token, `${secret}-different`)).toBeNull();
    expect(verifyPagePreviewToken("not-a-token", secret)).toBeNull();
  });
});
