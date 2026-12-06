import { afterEach, describe, expect, it, vi } from "vitest";
import { env } from "@/lib/env";

describe("env.NEXT_PUBLIC_SERVER_URL", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("normalizes valid http/https URLs to their origin", () => {
    vi.stubEnv("NEXT_PUBLIC_SERVER_URL", "https://terralearn.org/some-path/");
    expect(env.NEXT_PUBLIC_SERVER_URL).toBe("https://terralearn.org");

    vi.stubEnv("NEXT_PUBLIC_SERVER_URL", "http://localhost:3000");
    expect(env.NEXT_PUBLIC_SERVER_URL).toBe("http://localhost:3000");
  });

  it("accepts quoted or scheme-less hostnames (e.g. Vercel hostnames)", () => {
    vi.stubEnv("NEXT_PUBLIC_SERVER_URL", '"terralearn.org"');
    expect(env.NEXT_PUBLIC_SERVER_URL).toBe("https://terralearn.org");
  });

  it("falls back to VERCEL_PROJECT_PRODUCTION_URL or VERCEL_URL on Vercel", () => {
    vi.stubEnv("NEXT_PUBLIC_SERVER_URL", "");
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "terralearn.org");
    expect(env.NEXT_PUBLIC_SERVER_URL).toBe("https://terralearn.org");
  });

  it("throws on invalid URLs", () => {
    vi.stubEnv("NEXT_PUBLIC_SERVER_URL", "not a valid url");
    expect(() => env.NEXT_PUBLIC_SERVER_URL).toThrow(
      "NEXT_PUBLIC_SERVER_URL must be a valid absolute URL",
    );
  });
});

