import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST, handleMuxEvent } from "../route";

vi.mock("@/payload.config", () => ({
  default: {},
}));

vi.mock("payload", () => ({
  getPayload: vi.fn(),
}));

vi.mock("@/lib/video/mux-service", () => ({
  verifyMuxWebhookSignature: vi.fn(),
}));

vi.mock("@/lib/env", () => ({
  env: {
    MUX_WEBHOOK_SECRET: "test-webhook-secret-at-least-32-chars-long",
    EMAIL_FROM: "test@example.com",
  },
}));

vi.mock("server-only", () => ({}));

import { verifyMuxWebhookSignature } from "@/lib/video/mux-service";

describe("POST /api/mux/webhook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when signature verification fails", async () => {
    vi.mocked(verifyMuxWebhookSignature).mockRejectedValueOnce(new Error("Invalid"));
    const req = new Request("http://localhost/api/mux/webhook", {
      method: "POST",
      body: JSON.stringify({ type: "video.asset.ready" }),
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("returns 400 when body is invalid JSON", async () => {
    vi.mocked(verifyMuxWebhookSignature).mockResolvedValueOnce(undefined);
    const req = new Request("http://localhost/api/mux/webhook", {
      method: "POST",
      body: "not json",
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});

describe("handleMuxEvent", () => {
  const mockFind = vi.fn();
  const mockUpdate = vi.fn();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mockPayload = { find: mockFind, update: mockUpdate } as any;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("handles video.upload.asset_created", async () => {
    mockFind.mockResolvedValueOnce({ docs: [{ id: 123, providerVideoId: "upload-1" }] });
    await handleMuxEvent(mockPayload, "video.upload.asset_created", {
      id: "upload-1",
      asset_id: "asset-1",
    });

    expect(mockFind).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: "videos",
        where: { providerVideoId: { equals: "upload-1" } },
      }),
    );
    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: "videos",
        id: 123,
        data: expect.objectContaining({
          providerVideoId: "asset-1",
          sourceUrl: "mux://asset/asset-1",
          thumbnailStatus: "pending",
        }),
      }),
    );
  });

  it("handles video.asset.ready", async () => {
    mockFind.mockResolvedValueOnce({ docs: [{ id: 123, providerVideoId: "asset-1" }] });
    await handleMuxEvent(mockPayload, "video.asset.ready", {
      id: "asset-1",
      playback_ids: [{ policy: "public", id: "playback-123" }],
    });

    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: "videos",
        id: 123,
        data: expect.objectContaining({
          providerVideoId: "playback-123",
          sourceUrl: "https://stream.mux.com/playback-123.m3u8",
          thumbnailStatus: "available",
        }),
      }),
    );
  });

  it("is idempotent on duplicate video.asset.ready event", async () => {
    mockFind.mockResolvedValueOnce({ docs: [{ id: 123, providerVideoId: "playback-123" }] });
    await handleMuxEvent(mockPayload, "video.asset.ready", {
      id: "asset-1",
      playback_ids: [{ policy: "public", id: "playback-123" }],
    });

    // Should not call update because providerVideoId is already playback-123
    expect(mockUpdate).not.toHaveBeenCalled();
  });

  it("handles video.asset.errored", async () => {
    mockFind.mockResolvedValueOnce({ docs: [{ id: 123, providerVideoId: "asset-1" }] });
    await handleMuxEvent(mockPayload, "video.asset.errored", {
      id: "asset-1",
    });

    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: "videos",
        id: 123,
        data: { thumbnailStatus: "missing" },
      }),
    );
  });
});
