import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPayload } from "payload";
import { getPublishedPageBySlug } from "@/lib/repositories/payload-page.repository";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@/payload.config", () => ({ default: {} }));

describe("getPublishedPageBySlug", () => {
  beforeEach(() => {
    vi.mocked(getPayload).mockReset();
  });

  it("returns null when the requested page is missing or unpublished", async () => {
    vi.mocked(getPayload).mockResolvedValue({
      find: vi.fn().mockResolvedValue({ docs: [] }),
    } as never);

    await expect(getPublishedPageBySlug("not-published")).resolves.toBeNull();
  });

  it("propagates Payload/database errors instead of returning a fallback result", async () => {
    const databaseError = new Error("database unavailable");
    vi.mocked(getPayload).mockResolvedValue({
      find: vi.fn().mockRejectedValue(databaseError),
    } as never);

    await expect(getPublishedPageBySlug("about")).rejects.toBe(databaseError);
  });
});
