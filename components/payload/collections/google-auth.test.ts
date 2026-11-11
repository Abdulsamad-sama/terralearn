/**
 * Unit tests for Google OAuth callback helpers.
 * Uses vi.mock to avoid real network or Payload calls.
 */
import { describe, it, expect, vi, type MockedFunction } from "vitest";
import { verifyOAuthState, exchangeCodeForProfile } from "./google-auth";

// ── verifyOAuthState ──────────────────────────────────────────────────────────

describe("verifyOAuthState", () => {
  it("returns null when state matches", () => {
    expect(verifyOAuthState("abc123", "abc123")).toBeNull();
  });

  it("returns state_mismatch when states differ", () => {
    expect(verifyOAuthState("abc", "xyz")).toBe("state_mismatch");
  });

  it("returns state_mismatch when returnedState is null", () => {
    expect(verifyOAuthState(null, "stored")).toBe("state_mismatch");
  });

  it("returns state_mismatch when storedState is undefined", () => {
    expect(verifyOAuthState("abc", undefined)).toBe("state_mismatch");
  });
});

// ── exchangeCodeForProfile ────────────────────────────────────────────────────

const mockFetch = vi.fn() as MockedFunction<typeof fetch>;
vi.stubGlobal("fetch", mockFetch);

function mockTokenSuccess(accessToken = "tok_123") {
  mockFetch.mockResolvedValueOnce(
    new Response(JSON.stringify({ access_token: accessToken }), { status: 200 }),
  );
}

function mockUserInfo(profile: Record<string, unknown>, status = 200) {
  mockFetch.mockResolvedValueOnce(new Response(JSON.stringify(profile), { status }));
}

describe("exchangeCodeForProfile", () => {
  it("returns error when token exchange fails", async () => {
    mockFetch.mockResolvedValueOnce(new Response("", { status: 400 }));
    const result = await exchangeCodeForProfile("code", "redirect", "cid", "csecret");
    expect(result).toEqual({ error: "oauth_failed" });
  });

  it("returns error when no access_token in response", async () => {
    mockFetch.mockResolvedValueOnce(
      new Response(JSON.stringify({ refresh_token: "rt" }), { status: 200 }),
    );
    const result = await exchangeCodeForProfile("code", "redirect", "cid", "csecret");
    expect(result).toEqual({ error: "oauth_failed" });
  });

  it("returns error when userinfo fetch fails", async () => {
    mockTokenSuccess();
    mockFetch.mockResolvedValueOnce(new Response("", { status: 403 }));
    const result = await exchangeCodeForProfile("code", "redirect", "cid", "csecret");
    expect(result).toEqual({ error: "oauth_failed" });
  });

  it("returns unverified_email when email_verified is false", async () => {
    mockTokenSuccess();
    mockUserInfo({
      sub: "123",
      email: "user@example.com",
      name: "User",
      email_verified: false,
    });
    const result = await exchangeCodeForProfile("code", "redirect", "cid", "csecret");
    expect(result).toEqual({ error: "unverified_email" });
  });

  it("returns profile when exchange succeeds and email is verified", async () => {
    mockTokenSuccess();
    mockUserInfo({
      sub: "123",
      email: "user@example.com",
      name: "User",
      email_verified: true,
    });
    const result = await exchangeCodeForProfile("code", "redirect", "cid", "csecret");
    expect(result).toEqual({
      profile: {
        sub: "123",
        email: "user@example.com",
        name: "User",
        email_verified: true,
      },
    });
  });
});

