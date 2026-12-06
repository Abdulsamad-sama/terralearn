import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPayload } from "payload";
import {
  getPublicCategoryBySlug,
  getPublicCategories,
} from "@/lib/repositories/payload-category.repository";
import { ContentUnavailableError } from "@/lib/errors";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@/payload.config", () => ({ default: {} }));

describe("payload-category repository", () => {
  beforeEach(() => {
    vi.mocked(getPayload).mockReset();
  });

  describe("getPublicCategoryBySlug", () => {
    it("returns null for a missing slug", async () => {
      vi.mocked(getPayload).mockResolvedValue({
        find: vi.fn().mockResolvedValue({ docs: [] }),
      } as never);

      await expect(getPublicCategoryBySlug("missing-category")).resolves.toBeNull();
    });

    it("throws ContentUnavailableError for simulated DB error", async () => {
      const databaseError = new Error("database unavailable");
      vi.mocked(getPayload).mockResolvedValue({
        find: vi.fn().mockRejectedValue(databaseError),
      } as never);

      await expect(getPublicCategoryBySlug("climate")).rejects.toThrow(ContentUnavailableError);
      await expect(getPublicCategoryBySlug("climate")).rejects.toMatchObject({
        cause: databaseError,
      });
    });
  });

  describe("getPublicCategories", () => {
    it("throws ContentUnavailableError for simulated DB error", async () => {
      const databaseError = new Error("db query failed");
      vi.mocked(getPayload).mockResolvedValue({
        find: vi.fn().mockRejectedValue(databaseError),
      } as never);

      await expect(getPublicCategories()).rejects.toThrow(ContentUnavailableError);
    });
  });
});

