import "server-only";

import { getPayload } from "payload";
import config from "@/payload.config";

export async function getPublicCategoryBySlug(slug: string) {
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
}

export async function getPublicCategories() {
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
}
