import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPayload } from "payload";
import {
  getPublishedProgramsByType,
  getActiveAnnouncements,
} from "@/lib/repositories/payload-program.repository";
import { ContentUnavailableError } from "@/lib/errors";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@/payload.config", () => ({ default: {} }));

describe("payload-program repository", () => {
  beforeEach(() => {
    vi.mocked(getPayload).mockReset();
  });

  describe("getPublishedProgramsByType", () => {
    it("returns empty array when no programs match", async () => {
      vi.mocked(getPayload).mockResolvedValue({
        find: vi.fn().mockResolvedValue({ docs: [] }),
      } as never);

      await expect(getPublishedProgramsByType("events")).resolves.toEqual([]);
    });

    it("throws ContentUnavailableError for simulated DB error", async () => {
      const databaseError = new Error("database unavailable");
      vi.mocked(getPayload).mockResolvedValue({
        find: vi.fn().mockRejectedValue(databaseError),
      } as never);

      await expect(getPublishedProgramsByType("courses")).rejects.toThrow(ContentUnavailableError);
      await expect(getPublishedProgramsByType("courses")).rejects.toMatchObject({
        cause: databaseError,
      });
    });
  });

  describe("getActiveAnnouncements", () => {
    it("throws ContentUnavailableError for simulated DB error", async () => {
      const databaseError = new Error("db failure");
      vi.mocked(getPayload).mockResolvedValue({
        find: vi.fn().mockRejectedValue(databaseError),
      } as never);

      await expect(getActiveAnnouncements()).rejects.toThrow(ContentUnavailableError);
    });
  });
});

