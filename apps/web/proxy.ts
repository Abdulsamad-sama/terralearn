import { getPayload } from "payload";
import payloadConfig from "@/payload.config";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Root paths that are handled by explicit Next.js routes and should NOT be
 * treated as Payload CMS page slugs.
 */
const nonCmsRootPaths = new Set([
  "about",
  "admin",
  "api",
  "auth-error",
  "categories",
  "contact",
  "courses",
  "explore",
  "forgot-password",
  "login",
  "partners", // designed Schools & Organisations page (/admin → Schools & Organisations)
  "faqs", // designed FAQs page (/admin → FAQs page)
  "pricing", // designed Pricing page (/admin → Pricing page)
  "book-a-demo", // designed page (/admin → Book a Demo page)
  "partner-with-us", // designed page (/admin → Partner with Us page)
  "preview",
  "privacy",
  "reset-password",
  "schools-partners",
  "terms",
  "unsubscribe",
  "verify-email",
  // "cms" removed — admin is now at /admin
]);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const pathSegments = pathname.split("/").filter(Boolean);
  const rootSlug = pathSegments.length === 1 ? pathSegments[0] : undefined;

  // Check CMS-managed single-segment paths (e.g. /partners, /get-involved)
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

  // /admin is handled by Payload's built-in auth — no middleware session check needed.
  // Payload redirects unauthenticated requests to /admin/login automatically.
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/:slug"],
};
