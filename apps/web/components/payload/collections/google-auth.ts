/**
 * Google OAuth lifecycle helpers used by the callback route.
 * Each function does exactly one thing.
 */

import { NextResponse } from "next/server";
import type { Payload } from "payload";
import { jwtSign, getFieldsToSign } from "payload";
import type { User } from "@/payload-types";
import { userHasAssignedRole } from "@/components/payload/access/role-access";
import { writeAudit } from "@/components/payload/audit/write-audit";

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo";

export type GoogleProfile = {
  sub: string;
  email: string;
  name: string;
  email_verified: boolean;
  picture?: string;
};

export type OAuthError =
  | "state_mismatch"
  | "no_code"
  | "oauth_failed"
  | "unverified_email"
  | "not_provisioned"
  | "account_disabled"
  | "no_role"
  | "auth_failed";

// ── 1. CSRF check ────────────────────────────────────────────────────────────

export function verifyOAuthState(
  returnedState: string | null,
  storedState: string | undefined,
): OAuthError | null {
  if (!returnedState || !storedState || returnedState !== storedState) {
    return "state_mismatch";
  }
  return null;
}

// ── 2. Token exchange + userinfo ─────────────────────────────────────────────

export async function exchangeCodeForProfile(
  code: string,
  redirectUri: string,
  clientId: string,
  clientSecret: string,
): Promise<{ profile: GoogleProfile } | { error: OAuthError }> {
  const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) {
    console.error(`[Google OAuth] Token exchange failed: ${tokenRes.status}`);
    return { error: "oauth_failed" };
  }

  const tokens = (await tokenRes.json()) as { access_token?: string };
  if (!tokens.access_token) {
    console.error("[Google OAuth] No access_token in token response");
    return { error: "oauth_failed" };
  }

  const userRes = await fetch(GOOGLE_USERINFO_URL, {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  });

  if (!userRes.ok) {
    console.error(`[Google OAuth] Userinfo fetch failed: ${userRes.status}`);
    return { error: "oauth_failed" };
  }

  const profile = (await userRes.json()) as GoogleProfile;

  if (!profile.email_verified) {
    console.error(`[Google OAuth] Unverified email: ${profile.email}`);
    return { error: "unverified_email" };
  }

  return { profile };
}

// ── 3. Find pre-provisioned Payload user ─────────────────────────────────────

export async function findProvisionedUser(
  payload: Payload,
  email: string,
): Promise<{ user: User } | { error: OAuthError }> {
  const result = await payload.find({
    collection: "users",
    where: { email: { equals: email } },
    limit: 1,
    overrideAccess: true,
  });

  if (result.docs.length === 0) {
    console.error(`[Google OAuth] No provisioned user for email: ${email}`);
    return { error: "not_provisioned" };
  }

  const user = result.docs[0] as User;

  if (user.status === "disabled") {
    console.error(`[Google OAuth] Account disabled: ${email}`);
    return { error: "account_disabled" };
  }

  const fakeReq = { payload, user, context: {} } as Parameters<typeof userHasAssignedRole>[0];
  if (!(await userHasAssignedRole(fakeReq, user))) {
    console.error(`[Google OAuth] No active role for user: ${email}`);
    return { error: "no_role" };
  }

  return { user };
}

// ── 4. Transition invited→active and write audit ─────────────────────────────

export async function completeLogin(payload: Payload, user: User): Promise<void> {
  if (user.status === "invited") {
    await payload.update({
      collection: "users",
      id: user.id,
      data: { status: "active" },
      overrideAccess: true,
      context: { skipAudit: true },
    });
  }
  const fakeReq = { payload, user, context: {} } as Parameters<typeof writeAudit>[0]["req"];
  await writeAudit({ action: "users.login", doc: user, entityType: "users", req: fakeReq });
}

// ── 5. Create Payload session, sign JWT, build Set-Cookie header string ───────

type CollectionAuth = {
  useSessions: boolean;
  tokenExpiration: number;
  cookies: { secure?: boolean; sameSite?: string | boolean; domain?: string };
};

type SessionEntry = { id: string; createdAt: Date; expiresAt: Date };

function buildSessionEntry(tokenExpiration: number): SessionEntry {
  const now = new Date();
  return {
    id: crypto.randomUUID(),
    createdAt: now,
    expiresAt: new Date(now.getTime() + tokenExpiration * 1000),
  };
}

function buildCookieString(
  name: string,
  token: string,
  auth: CollectionAuth,
  expiresAt: Date,
): string {
  const sameSite =
    typeof auth.cookies.sameSite === "string"
      ? auth.cookies.sameSite
      : auth.cookies.sameSite
        ? "Strict"
        : "Lax";
  const secure = auth.cookies.secure ?? false;
  let cookie = `${name}=${token}; Path=/; HttpOnly; SameSite=${sameSite}`;
  cookie += `; Expires=${expiresAt.toUTCString()}`;
  if (secure) cookie += "; Secure";
  if (auth.cookies.domain) cookie += `; Domain=${auth.cookies.domain}`;
  return cookie;
}

export async function startPayloadSession(
  payload: Payload,
  user: User,
): Promise<{ cookieString: string } | { error: OAuthError }> {
  const collectionConfig = payload.collections["users"]?.config;
  if (!collectionConfig) {
    console.error("[Google OAuth] users collection config not found");
    return { error: "auth_failed" };
  }

  const auth = collectionConfig.auth as unknown as CollectionAuth;
  const session = buildSessionEntry(auth.tokenExpiration);
  const sid = session.id;

  if (auth.useSessions) {
    const existing = user.sessions ?? [];
    const now = new Date();
    const live: SessionEntry[] = (existing as unknown as SessionEntry[]).filter(
      (s) => new Date(s.expiresAt) > now,
    );
    live.push(session);
    await payload.db.updateOne({
      id: user.id,
      collection: "users",
      data: { sessions: live } as Record<string, unknown>,
      returning: false,
    });
  }

  const fieldsToSign = getFieldsToSign({
    collectionConfig,
    email: user.email,
    sid: auth.useSessions ? sid : undefined,
    user,
  });

  const { token } = await jwtSign({
    fieldsToSign,
    secret: payload.secret,
    tokenExpiration: auth.tokenExpiration,
  });

  const cookieName = `${payload.config.cookiePrefix ?? "payload"}-token`;
  const cookieString = buildCookieString(cookieName, token, auth, session.expiresAt);

  return { cookieString };
}

// ── 6. Same-origin HTML hand-off response ─────────────────────────────────────

/**
 * Builds a 200 OK HTML hand-off response that navigates to the destination on the client.
 *
 * Why this is NOT a 3xx redirect:
 * When Google redirects back to /api/auth/google/callback, the browser's redirect chain
 * originates from accounts.google.com. An immediate HTTP 3xx redirect to /admin preserves
 * this cross-origin browsing context, causing the browser to send `Sec-Fetch-Site: cross-site`.
 * Payload 3.90+ rejects cookie-based authentication when CSRF protection is active and
 * Sec-Fetch-Site is `cross-site`, ignoring the session cookie and bouncing the user back to /login.
 *
 * Delivering a minimal 200 HTML response terminates the cross-site redirect chain.
 * The browser executes `location.replace(destination)` (or meta refresh), generating a fresh
 * `Sec-Fetch-Site: same-origin` request to /admin so Payload accepts the session cookie.
 */
export function buildSignedInResponse(
  cookieString: string,
  destination = "/admin",
): NextResponse {
  const safeDest = JSON.stringify(destination);
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta http-equiv="refresh" content="0;url=${destination}">
  <title>Signing in…</title>
  <script>location.replace(${safeDest});</script>
</head>
<body>
  <noscript>
    <p>Signing in… <a href="${destination}">Click here to continue to the admin dashboard</a>.</p>
  </noscript>
</body>
</html>`;

  const response = new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });

  // Cookie order matters: first call response.cookies.delete("_oauth_state"),
  // then response.headers.append("Set-Cookie", cookieString).
  // Doing it the other way round silently drops the session cookie, because
  // ResponseCookies rewrites every Set-Cookie header.
  response.cookies.delete("_oauth_state");
  response.headers.append("Set-Cookie", cookieString);

  return response;
}

