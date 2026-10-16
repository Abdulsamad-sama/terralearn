import { describe, expect, it } from "vitest";
import { createPagePreviewToken, verifyPagePreviewToken } from "@/lib/page-preview";

const secret = "test-only-preview-secret-with-at-least-32-characters";

describe("signed page preview tokens", () => {
  it("round-trips the slug and authenticated user ID", () => {
    const token = createPagePreviewToken("about", 42, secret);
    expect(verifyPagePreviewToken(token, secret)).toMatchObject({ slug: "about", userId: 42 });
  });

  it("rejects tampering, another secret and malformed tokens", () => {
    const token = createPagePreviewToken("about", 42, secret);
    expect(verifyPagePreviewToken(`${token}x`, secret)).toBeNull();
    expect(verifyPagePreviewToken(token, `${secret}-different`)).toBeNull();
    expect(verifyPagePreviewToken("not-a-token", secret)).toBeNull();
  });
});
