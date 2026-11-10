import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPayload } from "payload";
import { getContentBySlug, getPublishedContent } from "@/lib/repositories/content.repository";
import { ContentUnavailableError } from "@/lib/errors";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@/payload.config", () => ({ default: {} }));

describe("content repository", () => {
  beforeEach(() => {
    vi.mocked(getPayload).mockReset();
  });

  describe("getContentBySlug", () => {
    it("returns null for a missing slug", async () => {
      vi.mocked(getPayload).mockResolvedValue({
        find: vi.fn().mockResolvedValue({ docs: [] }),
      } as never);

      await expect(getContentBySlug("missing-video")).resolves.toBeNull();
    });

    it("throws ContentUnavailableError for simulated DB error", async () => {
      const databaseError = new Error("database unavailable");
      vi.mocked(getPayload).mockResolvedValue({
        find: vi.fn().mockRejectedValue(databaseError),
      } as never);

      await expect(getContentBySlug("test-video")).rejects.toThrow(ContentUnavailableError);
      await expect(getContentBySlug("test-video")).rejects.toMatchObject({
        cause: databaseError,
      });
    });
  });

  describe("getPublishedContent", () => {
    it("throws ContentUnavailableError for simulated DB error", async () => {
      const databaseError = new Error("database connection failed");
      vi.mocked(getPayload).mockResolvedValue({
        find: vi.fn().mockRejectedValue(databaseError),
      } as never);

      await expect(getPublishedContent()).rejects.toThrow(ContentUnavailableError);
    });
  });
});

