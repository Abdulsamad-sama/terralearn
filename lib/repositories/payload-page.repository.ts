import "server-only";

import { getPayload } from "payload";
import config from "@/payload.config";

export async function getPublishedPageBySlug(slug: string) {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: "pages",
      where: { and: [{ slug: { equals: slug } }, { _status: { equals: "published" } }] },
      limit: 1,
      depth: 3,
      overrideAccess: false,
    });
    return result.docs[0] ?? null;
  } catch {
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
    });
    return result.docs;
  } catch {
    return [];
  }
}

export async function getPublishedHome() {
  try {
    const payload = await getPayload({ config });
    return await payload.findGlobal({
      slug: "home",
      depth: 3,
      draft: false,
      overrideAccess: true,
    });
  } catch {
    return null;
  }
}
