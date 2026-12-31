import "server-only";

import { revalidateTag, unstable_cache } from "next/cache";

export const CACHE_TAGS = {
  collection: (name: string) => `collection:${name}`,
  doc: (collection: string, slug: string) => `${collection}:${slug}`,
  global: (name: string) => `global:${name}`,
} as const;

export const PAGE_SECTION_COLLECTIONS = [
  "pages",
  "videos",
  "categories",
  "sdg-goals",
  "events",
  "campaigns",
  "announcements",
  "courses",
  "faq",
  "testimonials",
  "logos",
  "media",
] as const;

export const PAGE_DEPENDENCY_TAGS: readonly string[] = PAGE_SECTION_COLLECTIONS.map(
  (collection) => CACHE_TAGS.collection(collection),
);

const GLOBAL_SLUGS = new Set(["home", "homePage", "aboutPage", "schoolsPage", "faqsPage", "pricingPage", "libraryPage", "demoPage", "partnerPage", "learnerHome", "siteSettings", "navigation", "footer"]);

export function revalidateResource(resourceSlug: string, docSlug?: string): void {
  const tags: string[] = [];

  if (GLOBAL_SLUGS.has(resourceSlug)) {
    tags.push(CACHE_TAGS.global(resourceSlug));
  } else {
    tags.push(CACHE_TAGS.collection(resourceSlug));
    if (docSlug) {
      tags.push(CACHE_TAGS.doc(resourceSlug, docSlug));
    }
  }

  for (const tag of tags) {
    try {
      revalidateTag(tag, "max");
    } catch (error) {
      if (error instanceof Error && error.message.includes("static generation store missing")) {
        continue;
      }
      console.warn(`[revalidate] Failed to revalidate tag "${tag}":`, error);
    }
  }
}

export async function withCache<T>(
  fetcher: () => Promise<T>,
  keyParts: string[],
  options: { tags: string[]; revalidate?: number },
): Promise<T> {
  try {
    const cachedFetcher = unstable_cache(fetcher, keyParts, {
      tags: options.tags,
      revalidate: options.revalidate ?? 3600,
    });
    return await cachedFetcher();
  } catch (error) {
    if (error instanceof Error && error.message.includes("incrementalCache missing")) {
      return fetcher();
    }
    throw error;
  }
}
