export const dynamic = "force-dynamic";

import { draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { getPayload } from "payload";
import config from "@/payload.config";
import { verifyPagePreviewToken } from "@/lib/page-preview";
import { env } from "@/lib/env";

function hasRoleAssignment(value: unknown): boolean {
  if (typeof value === "number" && Number.isSafeInteger(value)) return true;
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const id = Reflect.get(value, "id");
  return typeof id === "number" && Number.isSafeInteger(id);
}

function previewError(message: string, status: number, request: NextRequest) {
  const isHtml = request.headers.get("accept")?.includes("text/html") || request.headers.get("sec-fetch-dest") === "iframe";
  if (isHtml) {
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Preview Unavailable</title><style>body{font-family:Arial,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#f7f6ef;color:#18392d;text-align:center}.card{background:#fff;padding:28px 24px;border-radius:12px;border:1px solid #dce1d6;max-width:380px;box-shadow:0 1px 3px rgba(0,0,0,.05)}h2{margin:0 0 10px;font-size:18px}p{margin:0;font-size:14px;color:#586a5c;line-height:1.5}</style></head><body><div class="card"><h2>Preview Unavailable</h2><p>${message}</p></div></body></html>`;
    return new NextResponse(html, { status, headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
  return NextResponse.json({ error: message }, { status });
}

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  if (!token) return previewError("Preview authorization is required.", 401, request);
  const claims = verifyPagePreviewToken(token, env.PREVIEW_SECRET);
  if (!claims) return previewError("Preview authorization has expired or is invalid.", 401, request);

  const payload = await getPayload({ config });
  const auth = await payload.auth({ headers: request.headers });
  if (!auth.user || auth.user.id !== claims.userId) {
    return previewError("Sign in to the CMS to preview this page.", 401, request);
  }
  const user = await payload.findByID({ collection: "users", id: claims.userId, depth: 0, overrideAccess: true }).catch(() => null);
  if (!user || user.status !== "active" || !hasRoleAssignment(user.roleAssignment)) {
    return previewError("A permitted CMS user is required to preview this page.", 403, request);
  }
  if (claims.slug === "home") {
    await payload.findGlobal({ slug: "home", depth: 0, overrideAccess: true });
  } else {
    const pages = await payload.find({
      collection: "pages",
      where: { slug: { equals: claims.slug } },
      limit: 1,
      depth: 0,
      draft: true,
      overrideAccess: true,
    });
    if (!pages.docs[0]) return previewError("Page not found.", 404, request);
  }

  const mode = await draftMode();
  mode.enable();
  return NextResponse.redirect(new URL(`/preview/${encodeURIComponent(claims.slug)}`, request.url));
}

export async function DELETE() {
  const mode = await draftMode();
  mode.disable();
  return NextResponse.json({ ok: true });
}
