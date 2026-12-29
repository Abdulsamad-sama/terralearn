import type { MetadataRoute } from "next";
import { APP_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${APP_URL}/sign-up` }, { url: `${APP_URL}/log-in` }];
}
