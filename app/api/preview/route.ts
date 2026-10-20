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

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  if (!token) return NextResponse.json({ error: "Preview authorization is required." }, { status: 401 });
  const claims = verifyPagePreviewToken(token, env.PREVIEW_SECRET);
  if (!claims) return NextResponse.json({ error: "Preview authorization has expired or is invalid." }, { status: 401 });

  const payload = await getPayload({ config });
  const auth = await payload.auth({ headers: request.headers });
  if (!auth.user || auth.user.id !== claims.userId) {
    return NextResponse.json({ error: "Sign in to the CMS to preview this page." }, { status: 401 });
  }
  const user = await payload.findByID({ collection: "users", id: claims.userId, depth: 0, overrideAccess: true }).catch(() => null);
  if (!user || user.status !== "active" || !hasRoleAssignment(user.roleAssignment)) {
    return NextResponse.json({ error: "A permitted CMS user is required to preview this page." }, { status: 403 });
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
    if (!pages.docs[0]) return NextResponse.json({ error: "Page not found." }, { status: 404 });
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
