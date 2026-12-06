import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockClient } = vi.hoisted(() => {
  const verifySignature = vi.fn();
  const uploadsCreate = vi.fn();
  return {
    mockClient: {
      webhooks: { verifySignature },
      video: { uploads: { create: uploadsCreate } },
    },
  };
});

// Mock the entire @mux/mux-node module so no real HTTP calls are made.
vi.mock("@mux/mux-node", () => ({
  default: vi.fn(() => mockClient),
}));

// Mock lib/mux so getMuxClient() returns our mock client.
vi.mock("@/lib/mux", () => ({
  getMuxClient: () => mockClient,
}));

// server-only guard
vi.mock("server-only", () => ({}));

import { getMuxPlaybackUrl, verifyMuxWebhookSignature, createMuxDirectUpload } from "../mux-service";

describe("getMuxPlaybackUrl", () => {
  it("returns the HLS stream URL", () => {
    expect(getMuxPlaybackUrl("abc123")).toBe("https://stream.mux.com/abc123.m3u8");
  });
});

describe("verifyMuxWebhookSignature", () => {
  beforeEach(() => {
    mockClient.webhooks.verifySignature.mockReset();
  });

  it("calls the SDK verifySignature with body, headers and secret", async () => {
    mockClient.webhooks.verifySignature.mockResolvedValueOnce(undefined);
    const headers = new Headers({ "mux-signature": "v1=abc" });
    await verifyMuxWebhookSignature('{"type":"test"}', headers, "my-secret");
    expect(mockClient.webhooks.verifySignature).toHaveBeenCalledWith(
      '{"type":"test"}',
      headers,
      "my-secret",
    );
  });

  it("throws when the SDK throws (bad signature)", async () => {
    mockClient.webhooks.verifySignature.mockRejectedValueOnce(new Error("bad sig"));
    await expect(
      verifyMuxWebhookSignature("body", new Headers(), "secret"),
    ).rejects.toThrow("bad sig");
  });
});

describe("createMuxDirectUpload", () => {
  beforeEach(() => {
    mockClient.video.uploads.create.mockReset();
  });

  it("returns uploadId and uploadUrl from the Mux API", async () => {
    mockClient.video.uploads.create.mockResolvedValueOnce({
      id: "upload-001",
      url: "https://storage.googleapis.com/mux-uploads/upload-001",
    });
    const result = await createMuxDirectUpload("https://terralearn.org");
    expect(result).toEqual({
      uploadId: "upload-001",
      uploadUrl: "https://storage.googleapis.com/mux-uploads/upload-001",
    });
    expect(mockClient.video.uploads.create).toHaveBeenCalledWith({
      new_asset_settings: { playback_policy: ["public"] },
      cors_origin: "https://terralearn.org",
    });
  });

  it("throws when Mux does not return a URL", async () => {
    mockClient.video.uploads.create.mockResolvedValueOnce({ id: "upload-002", url: undefined });
    await expect(createMuxDirectUpload()).rejects.toThrow("Mux did not return an upload URL.");
  });
});

