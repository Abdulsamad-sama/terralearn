import "server-only";

import { getPayload } from "payload";
import config from "@/payload.config";
import { ContentUnavailableError } from "@/lib/errors";
import { CACHE_TAGS, withCache } from "@/lib/cms/revalidate";

export async function getPublicCategoryBySlug(slug: string) {
  return withCache(
    async () => {
      try {
        const payload = await getPayload({ config });
        const result = await payload.find({
          collection: "categories",
          where: {
            and: [
              { slug: { equals: slug } },
              { _status: { equals: "published" } },
            ],
          },
          depth: 2,
          limit: 1,
          overrideAccess: false,
          joins: {
            videos: {
              limit: 100,
              sort: "sortOrder",
              where: { _status: { equals: "published" } },
            },
          },
        });
        const category = result.docs[0];
        if (!category) return null;

        const videos = (category.videos?.docs ?? []).flatMap((video) =>
          typeof video === "object" ? [video] : [],
        );
        return { category, videos };
      } catch (error) {
        console.error(`Could not fetch published Payload category "${slug}" from collection "categories".`, error);
        throw new ContentUnavailableError(`Could not fetch category "${slug}"`, { cause: error });
      }
    },
    ["payload-category", slug],
    {
      tags: [CACHE_TAGS.collection("categories"), CACHE_TAGS.doc("categories", slug), CACHE_TAGS.collection("videos")],
    },
  );
}

export async function getPublicCategories() {
  return withCache(
    async () => {
      try {
        const payload = await getPayload({ config });
        const result = await payload.find({
          collection: "categories",
          where: { _status: { equals: "published" } },
          depth: 0,
          limit: 250,
          overrideAccess: false,
          sort: "sortOrder",
        });
        return result.docs;
      } catch (error) {
        console.error('Could not fetch published Payload categories from collection "categories".', error);
        throw new ContentUnavailableError("Could not fetch published categories", { cause: error });
      }
    },
    ["payload-categories"],
    {
      tags: [CACHE_TAGS.collection("categories")],
    },
  );
}
