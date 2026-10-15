import { betterFetch } from "@better-fetch/fetch";
import { getPayload } from "payload";
import type { auth } from "@/lib/auth";
import payloadConfig from "@/payload.config";
import { NextResponse, type NextRequest } from "next/server";

type Session = typeof auth.$Infer.Session;

const nonCmsRootPaths = new Set([
  "admin",
  "api",
  "auth-error",
  "categories",
  "contact",
  "courses",
  "explore",
  "forgot-password",
  "login",
  "preview",
  "privacy",
  "reset-password",
  "schools-partners",
  "terms",
  "verify-email",
  "cms",
]);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const pathSegments = pathname.split("/").filter(Boolean);
  const rootSlug = pathSegments.length === 1 ? pathSegments[0] : undefined;

  if (
    (request.method === "GET" || request.method === "HEAD") &&
    rootSlug !== undefined &&
    !rootSlug.includes(".") &&
    !nonCmsRootPaths.has(rootSlug)
  ) {
    const payload = await getPayload({ config: payloadConfig });
    const result = await payload.find({
      collection: "pages",
      where: {
        and: [
          { slug: { equals: rootSlug } },
          { _status: { equals: "published" } },
        ],
      },
      limit: 1,
      depth: 0,
      draft: false,
      overrideAccess: false,
    });
    if (!result.docs[0]) {
      return NextResponse.rewrite(new URL("/_not-found", request.url), { status: 404 });
    }
  }

  // Only /admin is protected — /dashboard no longer exists
  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  // Fetch session directly from the Better Auth API
  const { data: session } = await betterFetch<Session>(
    `${request.nextUrl.origin}/api/auth/get-session`,
    {
      headers: {
        cookie: request.headers.get("cookie") || "",
      },
    },
  );

  if (!session) {
    const callbackUrl = encodeURIComponent(`${request.nextUrl.pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(new URL(`/login?callbackUrl=${callbackUrl}`, request.url));
  }

  // Strictly protect /admin routes for ADMIN and EDITOR roles
  if (pathname.startsWith("/admin")) {
    if (session.user.role !== "ADMIN" && session.user.role !== "EDITOR") {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/:slug"],
};
