import "server-only";

import { getPayload } from "payload";
import config from "@/payload.config";
import { ContentUnavailableError } from "@/lib/errors";

export async function getPublishedPageBySlug(slug: string) {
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
}

export async function getPublishedPages() {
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
}

export async function getPublishedHome() {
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
}
