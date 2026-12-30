import { getPayload } from "payload";
import config from "@/payload.config";
import { hasSecret } from "@/lib/email/internal";
import { getPreferenceFlags, savePreferences } from "@/lib/email/preferences";

/** Internal endpoint used by the profile page in apps/learn. */
export async function GET(request: Request): Promise<Response> {
  if (!hasSecret(request, process.env.INTERNAL_API_SECRET)) {
    return new Response("Unauthorized", { status: 401 });
  }
  const email = new URL(request.url).searchParams.get("email");
  if (!email) return new Response("Bad request", { status: 400 });
  const prefs = await getPreferenceFlags(await getPayload({ config }), email);
  return Response.json(prefs, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request): Promise<Response> {
  if (!hasSecret(request, process.env.INTERNAL_API_SECRET)) {
    return new Response("Unauthorized", { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as { email?: unknown; types?: unknown } | null;
  if (typeof body?.email !== "string" || !Array.isArray(body.types)) {
    return new Response("Bad request", { status: 400 });
  }
  await savePreferences(
    await getPayload({ config }),
    body.email,
    body.types.map(String),
    "learn_profile",
  );
  return Response.json({ ok: true });
}

