/**
 * Google OAuth initiation route.
 * GET /api/auth/google → redirects to Google consent screen with a CSRF state cookie.
 */
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { env } from "@/lib/env";

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";

/** Step 1 — initiate OAuth redirect */
export async function GET(): Promise<NextResponse> {
  const state = crypto.randomUUID();

  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: `${env.NEXT_PUBLIC_SERVER_URL}/api/auth/google/callback`,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "select_account",
    state,
  });

  const response = NextResponse.redirect(`${GOOGLE_AUTH_URL}?${params.toString()}`);
  // Store state in a short-lived cookie for CSRF validation in the callback
  response.cookies.set("_oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 10, // 10 minutes
    path: "/",
  });
  return response;
}
