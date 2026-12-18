import "server-only";

import { getPayload } from "payload";
import config from "@/payload.config";
import { CACHE_TAGS, withCache } from "@/lib/cms/revalidate";
import { ContentUnavailableError } from "@/lib/errors";
import type { Faq } from "@/payload-types";

type FaqPlacement = Faq["placement"][number];

/**
 * Published FAQs for one page context (e.g. "general"), in CMS sort order.
 * Returns an empty list when none are published; throws
 * ContentUnavailableError when the CMS cannot be reached.
 */
export async function getPublishedFaqs(placement: FaqPlacement, limit: number): Promise<Faq[]> {
  return withCache(
    async () => {
      try {
        const payload = await getPayload({ config });
        const result = await payload.find({
          collection: "faq",
          where: { and: [{ _status: { equals: "published" } }, { placement: { in: [placement] } }] },
          sort: "sortOrder",
          limit,
          depth: 1,
          overrideAccess: false,
        });
        return result.docs;
      } catch (error) {
        console.error(`Could not fetch published FAQs for placement "${placement}".`, error);
        throw new ContentUnavailableError("Could not fetch FAQs", { cause: error });
      }
    },
    ["payload-faq", placement, String(limit)],
    { tags: [CACHE_TAGS.collection("faq")] },
  );
}
