import { NextResponse } from "next/server";
import {
  auth,
  checkIdentifierSignInThrottle,
  clearFailedSignInAttempts,
  recordFailedSignInAttempt,
  toNextJsHandler,
  type SignInIdentifierType,
} from "@terralearn/auth";

const handler = toNextJsHandler(auth);

export const GET = handler.GET;

async function extractSignInIdentifier(
  req: Request,
): Promise<{ type: SignInIdentifierType; identifier: string } | null> {
  const { pathname } = new URL(req.url);
  let type: SignInIdentifierType | null = null;
  if (pathname.endsWith("/sign-in/email")) {
    type = "email";
  } else if (pathname.endsWith("/sign-in/username")) {
    type = "username";
  }

  if (!type) return null;

  try {
    const body = (await req.clone().json()) as Record<string, unknown>;
    const raw = type === "email" ? body.email : body.username;
    if (typeof raw !== "string" || !raw.trim()) {
      return null;
    }
    return { type, identifier: raw.trim() };
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  const target = await extractSignInIdentifier(req);
  if (target) {
    const throttle = await checkIdentifierSignInThrottle(
      target.type,
      target.identifier,
    );
    if (!throttle.allowed) {
      return NextResponse.json(
        {
          code: "TOO_MANY_FAILED_ATTEMPTS",
          message: "Too many failed sign-in attempts. Please wait a moment and try again.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(throttle.retryAfterSeconds),
          },
        },
      );
    }
  }

  const res = await handler.POST(req);

  if (target) {
    if (res.ok) {
      await clearFailedSignInAttempts(target.type, target.identifier);
    } else if (res.status === 400 || res.status === 401 || res.status === 403) {
      await recordFailedSignInAttempt(target.type, target.identifier);
    }
  }

  return res;
}
