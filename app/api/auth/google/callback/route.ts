/**
 * Google OAuth callback — exchange code for identity, start Payload session, redirect.
 *
 * Split into small named functions so each does one job:
 *   verifyOAuthState     → CSRF check
 *   exchangeCodeForProfile → token exchange + userinfo
 *   findProvisionedUser  → DB lookup, disabled/role guards
 *   startPayloadSession  → addSessionToUser + jwtSign + cookie
 */
export const dynamic = "force-dynamic";

import { type NextRequest, NextResponse } from "next/server";
import { getPayload } from "payload";
import config from "@/payload.config";
import { env } from "@/lib/env";
import {
  verifyOAuthState,
  exchangeCodeForProfile,
  findProvisionedUser,
  completeLogin,
  startPayloadSession,
  type OAuthError,
} from "@/components/payload/collections/google-auth";

function redirectError(error: OAuthError): NextResponse {
  return NextResponse.redirect(`${env.NEXT_PUBLIC_SERVER_URL}/login?error=${error}`);
}

function buildRedirectUri(): string {
  return `${env.NEXT_PUBLIC_SERVER_URL}/api/auth/google/callback`;
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const returnedState = searchParams.get("state");
  const storedState = req.cookies.get("_oauth_state")?.value;

  const stateError = verifyOAuthState(returnedState, storedState);
  if (stateError) return redirectError(stateError);

  if (!code) return redirectError("no_code");

  const profileResult = await exchangeCodeForProfile(
    code,
    buildRedirectUri(),
    env.GOOGLE_CLIENT_ID,
    env.GOOGLE_CLIENT_SECRET,
  );
  if ("error" in profileResult) return redirectError(profileResult.error);

  const payload = await getPayload({ config });

  const userResult = await findProvisionedUser(payload, profileResult.profile.email);
  if ("error" in userResult) return redirectError(userResult.error);

  try {
    await completeLogin(payload, userResult.user);
  } catch (err) {
    console.error("[Google OAuth] completeLogin error:", err);
    // Non-fatal: audit failure must not block sign-in
  }

  const sessionResult = await startPayloadSession(payload, userResult.user);
  if ("error" in sessionResult) return redirectError(sessionResult.error);

  const response = NextResponse.redirect(`${env.NEXT_PUBLIC_SERVER_URL}/admin`);
  response.cookies.delete("_oauth_state");
  // Set the Payload session cookie using the string produced by generatePayloadCookie
  response.headers.append("Set-Cookie", sessionResult.cookieString);
  return response;
}
