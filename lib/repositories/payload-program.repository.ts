import "server-only";

import { getPayload } from "payload";
import type { Config } from "@/payload-types";
import config from "@/payload.config";
import { ContentUnavailableError } from "@/lib/errors";
import { CACHE_TAGS, withCache } from "@/lib/cms/revalidate";

export type PublicProgram = Pick<
  Config["collections"]["events"],
  "id" | "title" | "slug" | "description" | "targetAudience" | "launchText" | "startsAt" | "endsAt" | "ctaUrl" | "ctaLabel"
> & {
  flyer: Config["collections"]["events"]["flyer"];
};

function toPublicProgram(document: Config["collections"]["events"]): PublicProgram {
  return {
    id: document.id,
    title: document.title,
    slug: document.slug,
    description: document.description,
    targetAudience: document.targetAudience,
    launchText: document.launchText,
    startsAt: document.startsAt,
    endsAt: document.endsAt,
    ctaUrl: document.ctaUrl,
    ctaLabel: document.ctaLabel,
    flyer: document.flyer,
  };
}

export async function getPublishedProgramsByType(type: "events" | "campaigns" | "courses"): Promise<PublicProgram[]> {
  return withCache(
    async () => {
      try {
        const payload = await getPayload({ config });
        const where = { _status: { equals: "published" as const } };
        const options = { depth: 1 as const, limit: 250, overrideAccess: false as const, sort: "startsAt" };

        switch (type) {
          case "events": {
            const result = await payload.find({ collection: "events", where, ...options });
            return result.docs.map(toPublicProgram);
          }
          case "campaigns": {
            const result = await payload.find({ collection: "campaigns", where, ...options });
            return result.docs.map(toPublicProgram);
          }
          case "courses": {
            const result = await payload.find({ collection: "courses", where, ...options });
            return result.docs.map(toPublicProgram);
          }
        }
      } catch (error) {
        console.error(`Could not fetch published Payload programs for collection "${type}".`, error);
        throw new ContentUnavailableError(`Could not fetch programs for "${type}"`, { cause: error });
      }
    },
    ["payload-programs", type],
    {
      tags: [CACHE_TAGS.collection(type)],
    },
  );
}

export async function getActiveAnnouncements(now = new Date()): Promise<Config["collections"]["announcements"][]> {
  return withCache(
    async () => {
      try {
        const payload = await getPayload({ config });
        const nowISO = now.toISOString();
        const result = await payload.find({
          collection: "announcements",
          where: {
            and: [
              { _status: { equals: "published" } },
              { or: [{ startsAt: { exists: false } }, { startsAt: { less_than_equal: nowISO } }] },
              { or: [{ endsAt: { exists: false } }, { endsAt: { greater_than_equal: nowISO } }] },
            ],
          },
          depth: 1,
          limit: 3,
          overrideAccess: false,
          sort: "-startsAt",
        });
        return result.docs;
      } catch (error) {
        console.error('Could not fetch active Payload announcements from collection "announcements".', error);
        throw new ContentUnavailableError("Could not fetch active announcements", { cause: error });
      }
    },
    ["payload-announcements"],
    {
      tags: [CACHE_TAGS.collection("announcements")],
    },
  );
}
