import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { mediaSrc } from "./media-url";

const ENV_KEY = "NEXT_PUBLIC_SERVER_URL";

describe("mediaSrc", () => {
  beforeEach(() => {
    vi.stubEnv(ENV_KEY, "http://localhost:3000");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns null for null", () => {
    expect(mediaSrc(null)).toBeNull();
  });

  it("returns null for undefined", () => {
    expect(mediaSrc(undefined)).toBeNull();
  });

  it("returns null for empty string", () => {
    expect(mediaSrc("")).toBeNull();
  });

  it("returns a plain relative path unchanged", () => {
    expect(mediaSrc("/api/media/file/photo.png")).toBe("/api/media/file/photo.png");
  });

  it("strips origin from a same-origin absolute URL", () => {
    expect(mediaSrc("http://localhost:3000/api/media/file/photo.png")).toBe(
      "/api/media/file/photo.png",
    );
  });

  it("preserves the query string when stripping the origin", () => {
    expect(mediaSrc("http://localhost:3000/api/media/file/photo.png?v=1")).toBe(
      "/api/media/file/photo.png?v=1",
    );
  });

  it("leaves a URL on a different host unchanged", () => {
    const foreign = "https://cdn.example.com/photo.png";
    expect(mediaSrc(foreign)).toBe(foreign);
  });

  it('leaves a protocol-relative "//host/path" unchanged', () => {
    const protocolRelative = "//evil.example/x.png";
    expect(mediaSrc(protocolRelative)).toBe(protocolRelative);
  });

  it("matches when NEXT_PUBLIC_SERVER_URL has a trailing slash", () => {
    vi.stubEnv(ENV_KEY, "http://localhost:3000/");
    expect(mediaSrc("http://localhost:3000/api/media/file/photo.png")).toBe(
      "/api/media/file/photo.png",
    );
  });

  it("matches when NEXT_PUBLIC_SERVER_URL host is uppercase", () => {
    vi.stubEnv(ENV_KEY, "http://LOCALHOST:3000");
    expect(mediaSrc("http://localhost:3000/api/media/file/photo.png")).toBe(
      "/api/media/file/photo.png",
    );
  });

  it("leaves url unchanged when env is not set", () => {
    vi.unstubAllEnvs();
    delete process.env[ENV_KEY];
    const url = "http://localhost:3000/api/media/file/photo.png";
    expect(mediaSrc(url)).toBe(url);
  });
});
