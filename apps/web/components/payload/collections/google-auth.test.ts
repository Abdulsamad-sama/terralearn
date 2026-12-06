/**
 * Unit tests for Google OAuth callback helpers.
 * Uses vi.mock to avoid real network or Payload calls.
 */
import { describe, it, expect, vi, type MockedFunction } from "vitest";
import { verifyOAuthState, exchangeCodeForProfile, buildSignedInResponse } from "./google-auth";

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

// ── buildSignedInResponse ─────────────────────────────────────────────────────

describe("buildSignedInResponse", () => {
  it("returns 200 OK without Location header, containing meta refresh and location.replace", async () => {
    const res = buildSignedInResponse("payload-token=test-jwt; Path=/", "/admin");
    expect(res.status).toBe(200);
    expect(res.headers.get("Location")).toBeNull();
    expect(res.headers.get("Content-Type")).toBe("text/html; charset=utf-8");
    expect(res.headers.get("Cache-Control")).toBe("no-store");

    const text = await res.text();
    expect(text).toContain('http-equiv="refresh"');
    expect(text).toContain('content="0;url=/admin"');
    expect(text).toContain('location.replace("/admin")');
    expect(text).toContain("<title>Signing in…</title>");
  });

  it("includes the payload-token cookie and clears _oauth_state in Set-Cookie headers", () => {
    const res = buildSignedInResponse("payload-token=mock_token_value; Path=/; HttpOnly", "/admin");
    const cookies = res.headers.getSetCookie();

    expect(cookies).toBeDefined();
    expect(cookies.length).toBeGreaterThanOrEqual(2);

    const clearedOAuthState = cookies.find((c) => c.startsWith("_oauth_state="));
    expect(clearedOAuthState).toBeDefined();
    expect(clearedOAuthState).toContain("Expires=Thu, 01 Jan 1970 00:00:00 GMT");

    const payloadToken = cookies.find((c) => c.startsWith("payload-token="));
    expect(payloadToken).toBeDefined();
    expect(payloadToken).toContain("mock_token_value");
  });
});


