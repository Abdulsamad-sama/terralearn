import type { MetadataRoute } from "next";
import { APP_URL } from "@/lib/seo";

// Private pages are left crawlable on purpose, so search engines can see their noindex tag.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${APP_URL}/sitemap.xml` };
}
