import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPayload } from "payload";
import {
  getPublishedPageBySlug,
  getPublishedPages,
  getPublishedHome,
} from "@/lib/repositories/payload-page.repository";
import { ContentUnavailableError } from "@/lib/errors";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@/payload.config", () => ({ default: {} }));

describe("payload-page repository", () => {
  beforeEach(() => {
    vi.mocked(getPayload).mockReset();
  });

  describe("getPublishedPageBySlug", () => {
    it("returns null when the requested page is missing or unpublished", async () => {
      vi.mocked(getPayload).mockResolvedValue({
        find: vi.fn().mockResolvedValue({ docs: [] }),
      } as never);

      await expect(getPublishedPageBySlug("not-published")).resolves.toBeNull();
    });

    it("propagates Payload/database errors as ContentUnavailableError", async () => {
      const databaseError = new Error("database unavailable");
      vi.mocked(getPayload).mockResolvedValue({
        find: vi.fn().mockRejectedValue(databaseError),
      } as never);

      await expect(getPublishedPageBySlug("about")).rejects.toThrow(ContentUnavailableError);
      await expect(getPublishedPageBySlug("about")).rejects.toMatchObject({
        cause: databaseError,
      });
    });
  });

  describe("getPublishedPages", () => {
    it("propagates database errors as ContentUnavailableError", async () => {
      const databaseError = new Error("db down");
      vi.mocked(getPayload).mockResolvedValue({
        find: vi.fn().mockRejectedValue(databaseError),
      } as never);

      await expect(getPublishedPages()).rejects.toThrow(ContentUnavailableError);
    });
  });

  describe("getPublishedHome", () => {
    it("propagates database errors as ContentUnavailableError", async () => {
      const databaseError = new Error("db down");
      vi.mocked(getPayload).mockResolvedValue({
        findGlobal: vi.fn().mockRejectedValue(databaseError),
      } as never);

      await expect(getPublishedHome()).rejects.toThrow(ContentUnavailableError);
    });
  });
});
