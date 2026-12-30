import { getPayload } from "payload";
import config from "@/payload.config";
import { verifyUnsubscribeToken } from "@/lib/email/unsubscribe";
import { savePreferences, unsubscribeEmail } from "@/lib/email/preferences";

/**
 * POST /api/email/unsubscribe
 *
 * Handles:
 * 1. RFC 8058 one-click unsubscribe from email clients:
 *    POST /api/email/unsubscribe?token=... with body `List-Unsubscribe=One-Click`
 * 2. Confirmation button POSTs from /unsubscribe page:
 *    JSON or form body `{ token, scope: "type" | "all" | "save", types?: string[] }`
 *
 * GET is intentionally NOT supported so link scanners cannot unsubscribe anyone.
 */
export async function POST(req: Request): Promise<Response> {
  const url = new URL(req.url);
  let token = url.searchParams.get("token") ?? "";
  let scope: "type" | "all" | "save" = "type";
  let types: string[] = [];

  const contentType = req.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    const body = (await req.json().catch(() => null)) as {
      token?: unknown;
      scope?: unknown;
      types?: unknown;
    } | null;
    if (body && typeof body.token === "string") token = body.token;
    if (body?.scope === "all") scope = "all";
    else if (body?.scope === "save") scope = "save";
    if (Array.isArray(body?.types)) types = body.types.map(String);
  } else if (contentType.includes("application/x-www-form-urlencoded")) {
    const text = await req.text();
    const params = new URLSearchParams(text);
    const bodyToken = params.get("token");
    if (bodyToken) token = bodyToken;
    const bodyScope = params.get("scope");
    if (bodyScope === "all") scope = "all";
    else if (bodyScope === "save") scope = "save";
    types = params.getAll("types");
  }

  const claims = verifyUnsubscribeToken(token);
  if (!claims) {
    return Response.json(
      { ok: false, error: "This unsubscribe link is invalid or has been modified." },
      { status: 400 },
    );
  }

  const isOneClick = url.searchParams.has("token") && contentType.includes("application/x-www-form-urlencoded");
  const source = isOneClick ? "one_click" : "unsubscribe_page";

  try {
    const payload = await getPayload({ config });
    if (scope === "save") {
      await savePreferences(payload, claims.email, types, "unsubscribe_manage");
    } else {
      await unsubscribeEmail(payload, claims.email, scope, claims.type, source);
    }
    return Response.json({
      ok: true,
      email: claims.email,
      type: claims.type,
      scope,
    });
  } catch (err) {
    console.error("[email/unsubscribe] failed:", err);
    return Response.json(
      { ok: false, error: "Could not update your email preferences. Please try again." },
      { status: 500 },
    );
  }
}
