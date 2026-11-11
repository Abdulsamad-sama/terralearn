import "server-only";

import { getPayload } from "payload";
import config from "@/payload.config";
import { ContentUnavailableError } from "@/lib/errors";
import { CACHE_TAGS, PAGE_DEPENDENCY_TAGS, withCache } from "@/lib/cms/revalidate";

export async function getPublishedPageBySlug(slug: string) {
  return withCache(
    async () => {
      try {
        const payload = await getPayload({ config });
        const result = await payload.find({
          collection: "pages",
          where: { slug: { equals: slug } },
          limit: 1,
          depth: 3,
          overrideAccess: false,
          draft: false,
        });
        return result.docs[0] ?? null;
      } catch (error) {
        console.error(`Could not fetch published Payload page "${slug}" from collection "pages".`, error);
        throw new ContentUnavailableError(`Could not fetch page "${slug}"`, { cause: error });
      }
    },
    ["payload-page", slug],
    {
      tags: [CACHE_TAGS.collection("pages"), CACHE_TAGS.doc("pages", slug), ...PAGE_DEPENDENCY_TAGS],
    },
  );
}

export async function getPublishedPages() {
  return withCache(
    async () => {
      try {
        const payload = await getPayload({ config });
        const result = await payload.find({
          collection: "pages",
          where: { _status: { equals: "published" } },
          limit: 500,
          depth: 0,
          overrideAccess: false,
          draft: false,
        });
        return result.docs;
      } catch (error) {
        console.error('Could not fetch published Payload pages from collection "pages".', error);
        throw new ContentUnavailableError("Could not fetch published pages", { cause: error });
      }
    },
    ["payload-pages-list"],
    {
      tags: [CACHE_TAGS.collection("pages")],
    },
  );
}

export async function getPublishedHome() {
  return withCache(
    async () => {
      try {
        const payload = await getPayload({ config });
        const home = await payload.findGlobal({
          slug: "home",
          depth: 3,
          draft: false,
          overrideAccess: false,
        });
        return home ?? null;
      } catch (error) {
        console.error('Could not fetch published Payload home global from global "home".', error);
        throw new ContentUnavailableError("Could not fetch published home", { cause: error });
      }
    },
    ["payload-home"],
    {
      tags: [CACHE_TAGS.global("home"), ...PAGE_DEPENDENCY_TAGS],
    },
  );
}
