/**
 * Google OAuth callback — exchange code for identity, upsert Payload user, redirect.
 */
export const dynamic = "force-dynamic";

import { type NextRequest, NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@/payload.config";
import { env } from "@/lib/env";

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo";

interface GoogleUser {
  sub: string;
  email: string;
  name: string;
  picture?: string;
}

function buildRedirectUri(): string {
  return `${env.NEXT_PUBLIC_SERVER_URL}/api/auth/google/callback`;
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const returnedState = searchParams.get("state");
  const storedState = req.cookies.get("_oauth_state")?.value;

  // CSRF check
  if (!returnedState || !storedState || returnedState !== storedState) {
    return NextResponse.redirect(`${env.NEXT_PUBLIC_SERVER_URL}/login?error=state_mismatch`);
  }

  if (!code) {
    return NextResponse.redirect(`${env.NEXT_PUBLIC_SERVER_URL}/login?error=no_code`);
  }

  // Exchange code for tokens
  let googleUser: GoogleUser;
  try {
    const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: buildRedirectUri(),
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      throw new Error(`Token exchange failed: ${tokenRes.status}`);
    }

    const tokens = await tokenRes.json() as { access_token?: string };
    if (!tokens.access_token) throw new Error("No access_token in response");

    const userRes = await fetch(GOOGLE_USERINFO_URL, {
      headers: { Authorization: `Bearer ${tokens.access_token}` },
    });

    if (!userRes.ok) throw new Error(`Userinfo fetch failed: ${userRes.status}`);
    googleUser = await userRes.json() as GoogleUser;
  } catch (err) {
    console.error("[Google OAuth] Token/userinfo error:", err);
    return NextResponse.redirect(`${env.NEXT_PUBLIC_SERVER_URL}/login?error=oauth_failed`);
  }

  // Find or create Payload user
  const payload = await getPayload({ config });
  let payloadToken: string | null = null;

  try {
    // Check if user already exists
    const existing = await payload.find({
      collection: "users",
      where: { email: { equals: googleUser.email } },
      limit: 1,
      overrideAccess: true,
    });

    let userId: number | string;

    if (existing.docs.length > 0) {
      userId = existing.docs[0]!.id;
    } else {
      // No existing user — only an Admin can pre-provision users.
      // Google OAuth cannot auto-create CMS accounts for security.
      return NextResponse.redirect(
        `${env.NEXT_PUBLIC_SERVER_URL}/login?error=not_provisioned`,
      );
    }

    // Generate a Payload token for this user
    const tokenResult = await payload.find({
      collection: "users",
      where: { id: { equals: userId } },
      limit: 1,
      overrideAccess: true,
    });

    if (!tokenResult.docs[0]) throw new Error("User not found after lookup");

    // Use Payload's REST login endpoint to get a proper cookie-bearing response
    // We do this by calling the local API with overrideAccess to generate a token
    const loginRes = await payload.login({
      collection: "users",
      data: { email: googleUser.email, password: "" },
      overrideAccess: true,
    });

    payloadToken = (loginRes as unknown as { token?: string }).token ?? null;
  } catch (err) {
    console.error("[Google OAuth] Payload user error:", err);
    return NextResponse.redirect(`${env.NEXT_PUBLIC_SERVER_URL}/login?error=auth_failed`);
  }

  if (!payloadToken) {
    return NextResponse.redirect(`${env.NEXT_PUBLIC_SERVER_URL}/login?error=no_token`);
  }

  // Set Payload token cookie and redirect to admin
  const response = NextResponse.redirect(`${env.NEXT_PUBLIC_SERVER_URL}/admin`);
  response.cookies.delete("_oauth_state");
  response.cookies.set("payload-token", payloadToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 2, // 2 hours (matches Payload default)
  });
  return response;
}
