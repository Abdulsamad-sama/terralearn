import "server-only";

import { getPayload } from "payload";
import config from "@/payload.config";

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
    console.error("Could not fetch published Payload page by slug.", error);
    return null;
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
    console.error("Could not fetch published Payload pages.", error);
    return [];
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
    console.error("Could not fetch published Payload home global.", error);
    return null;
  }
}
