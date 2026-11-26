import "server-only";

import type { BasePayload, Where } from "payload";
import type {
  Announcement,
  Campaign,
  Course,
  Event,
  Home,
  Page,
} from "@/payload-types";
import {
  announcementsQueryKey,
  faqQueryKey,
  logoStripQueryKey,
  numericId,
  numericIds,
  programsQueryKey,
  testimonialsQueryKey,
  videoRowQueryKey,
  type PreviewSectionDataMap,
} from "@/lib/cms/preview-section-keys";

export type { PreviewSectionDataMap };
export type PreviewSection = NonNullable<Page["sections"] | Home["sections"]>[number];

function activeProgramWhere(): Where {
  const now = new Date().toISOString();
  return {
    and: [
      { _status: { equals: "published" } },
      { or: [{ startsAt: { less_than_equal: now } }, { startsAt: { exists: false } }] },
      { or: [{ endsAt: { greater_than_equal: now } }, { endsAt: { exists: false } }] },
    ],
  };
}

/**
 * Resolves all dynamic collection records and unpopulated media/video IDs needed
 * to render an accurate live preview of the supplied sections.
 */
export async function resolveSectionsPreviewData(
  payload: BasePayload,
  sections: PreviewSection[] | null | undefined,
): Promise<PreviewSectionDataMap> {
  const result: PreviewSectionDataMap = {
    videosByKey: {},
    announcementsByKey: {},
    programsByKey: {},
    faqByKey: {},
    testimonialsByKey: {},
    logosByKey: {},
    mediaById: {},
    videoById: {},
  };

  if (!sections?.length) return result;

  const tasks: Promise<void>[] = [];
  const seenKeys = new Set<string>();
  const neededMediaIds = new Set<number>();
  const neededVideoIds = new Set<number>();

  const collectMediaId = (val: unknown) => {
    if (typeof val === "number" && Number.isSafeInteger(val)) {
      neededMediaIds.add(val);
    }
  };
  const collectVideoId = (val: unknown) => {
    if (typeof val === "number" && Number.isSafeInteger(val)) {
      neededVideoIds.add(val);
    }
  };

  for (const section of sections) {
    const bg = Reflect.get(section, "background") as
      | { type?: string; image?: unknown; video?: unknown; posterImage?: unknown }
      | undefined;
    if (bg?.type === "image") collectMediaId(bg.image);
    if (bg?.type === "video") {
      collectVideoId(bg.video);
      collectMediaId(bg.posterImage);
    }

    switch (section.blockType) {
      case "hero":
      case "textMedia":
        collectMediaId(section.image);
        break;
      case "featuredVideo":
        collectVideoId(section.video);
        break;
      case "videoRow": {
        const key = videoRowQueryKey(section);
        if (seenKeys.has(`v:${key}`)) break;
        seenKeys.add(`v:${key}`);
        const max = section.maxItems ?? 4;
        if (section.source === "selected") {
          const ids = numericIds(section.videos);
          if (!ids.length) {
            result.videosByKey[key] = [];
            break;
          }
          tasks.push(
            payload
              .find({
                collection: "videos",
                where: { and: [{ _status: { equals: "published" } }, { id: { in: ids } }] },
                limit: max,
                depth: 2,
                overrideAccess: false,
              })
              .then((res) => {
                const byId = new Map(res.docs.map((d) => [d.id, d]));
                result.videosByKey[key] = ids.flatMap((id) => {
                  const doc = byId.get(id);
                  return doc ? [doc] : [];
                }).slice(0, max);
              })
              .catch(() => {
                result.videosByKey[key] = [];
              }),
          );
        } else {
          const categoryId = numericId(section.category);
          if (categoryId === null) {
            result.videosByKey[key] = [];
            break;
          }
          tasks.push(
            payload
              .find({
                collection: "videos",
                where: {
                  and: [
                    { _status: { equals: "published" } },
                    { categories: { contains: categoryId } },
                  ],
                },
                sort: "sortOrder",
                limit: max,
                depth: 2,
                overrideAccess: false,
              })
              .then((res) => {
                result.videosByKey[key] = res.docs.slice(0, max);
              })
              .catch(() => {
                result.videosByKey[key] = [];
              }),
          );
        }
        break;
      }
      case "announcements": {
        const key = announcementsQueryKey(section);
        if (seenKeys.has(`a:${key}`)) break;
        seenKeys.add(`a:${key}`);
        const max = section.maxItems ?? 3;
        tasks.push(
          payload
            .find({
              collection: "announcements",
              where: activeProgramWhere(),
              sort: "-startsAt",
              limit: max,
              depth: 2,
              overrideAccess: false,
            })
            .then((res) => {
              result.announcementsByKey[key] = res.docs;
            })
            .catch(() => {
              result.announcementsByKey[key] = [];
            }),
        );
        break;
      }
      case "programs": {
        const key = programsQueryKey(section);
        if (seenKeys.has(`p:${key}`)) break;
        seenKeys.add(`p:${key}`);
        const collection = section.programType;
        const max = section.maxItems ?? 3;
        if (section.selection === "selected") {
          const ids = (section.items ?? []).flatMap((item) => {
            const id = numericId(item.value);
            return item.relationTo === collection && id !== null ? [id] : [];
          });
          if (!ids.length) {
            result.programsByKey[key] = [];
            break;
          }
          tasks.push(
            payload
              .find({
                collection,
                where: { and: [{ _status: { equals: "published" } }, { id: { in: ids } }] },
                limit: max,
                depth: 2,
                overrideAccess: false,
              })
              .then((res) => {
                result.programsByKey[key] = res.docs.slice(0, max) as (Announcement | Event | Campaign | Course)[];
              })
              .catch(() => {
                result.programsByKey[key] = [];
              }),
          );
        } else if (collection === "courses") {
          tasks.push(
            payload
              .find({
                collection: "courses",
                where: { _status: { equals: "published" } },
                sort: "-updatedAt",
                limit: max,
                depth: 2,
                overrideAccess: false,
              })
              .then((res) => {
                result.programsByKey[key] = res.docs;
              })
              .catch(() => {
                result.programsByKey[key] = [];
              }),
          );
        } else {
          tasks.push(
            payload
              .find({
                collection,
                where: activeProgramWhere(),
                sort: "startsAt",
                limit: max,
                depth: 2,
                overrideAccess: false,
              })
              .then((res) => {
                result.programsByKey[key] = res.docs as (Announcement | Event | Campaign | Course)[];
              })
              .catch(() => {
                result.programsByKey[key] = [];
              }),
          );
        }
        break;
      }
      case "faq": {
        const key = faqQueryKey(section);
        if (seenKeys.has(`f:${key}`)) break;
        seenKeys.add(`f:${key}`);
        const max = section.maxItems ?? 8;
        if (section.selection === "selected") {
          const ids = numericIds(section.items);
          if (!ids.length) {
            result.faqByKey[key] = [];
            break;
          }
          tasks.push(
            payload
              .find({
                collection: "faq",
                where: { and: [{ _status: { equals: "published" } }, { id: { in: ids } }] },
                limit: max,
                depth: 1,
                overrideAccess: false,
              })
              .then((res) => {
                result.faqByKey[key] = res.docs.slice(0, max);
              })
              .catch(() => {
                result.faqByKey[key] = [];
              }),
          );
        } else if (section.placement?.length) {
          tasks.push(
            payload
              .find({
                collection: "faq",
                where: {
                  and: [
                    { _status: { equals: "published" } },
                    { placement: { in: section.placement } },
                  ],
                },
                sort: "sortOrder",
                limit: max,
                depth: 1,
                overrideAccess: false,
              })
              .then((res) => {
                result.faqByKey[key] = res.docs.slice(0, max);
              })
              .catch(() => {
                result.faqByKey[key] = [];
              }),
          );
        } else {
          result.faqByKey[key] = [];
        }
        break;
      }
      case "testimonials": {
        const key = testimonialsQueryKey(section);
        if (seenKeys.has(`t:${key}`)) break;
        seenKeys.add(`t:${key}`);
        const max = section.maxItems ?? 3;
        if (section.selection === "selected") {
          const ids = numericIds(section.items);
          if (!ids.length) {
            result.testimonialsByKey[key] = [];
            break;
          }
          tasks.push(
            payload
              .find({
                collection: "testimonials",
                where: {
                  and: [
                    { _status: { equals: "published" } },
                    { consentConfirmed: { equals: true } },
                    { id: { in: ids } },
                  ],
                },
                limit: max,
                depth: 1,
                overrideAccess: false,
              })
              .then((res) => {
                result.testimonialsByKey[key] = res.docs.slice(0, max);
              })
              .catch(() => {
                result.testimonialsByKey[key] = [];
              }),
          );
        } else {
          tasks.push(
            payload
              .find({
                collection: "testimonials",
                where: {
                  and: [
                    { _status: { equals: "published" } },
                    { consentConfirmed: { equals: true } },
                  ],
                },
                sort: "sortOrder",
                limit: max,
                depth: 1,
                overrideAccess: false,
              })
              .then((res) => {
                result.testimonialsByKey[key] = res.docs.slice(0, max);
              })
              .catch(() => {
                result.testimonialsByKey[key] = [];
              }),
          );
        }
        break;
      }
      case "logoStrip": {
        const key = logoStripQueryKey(section);
        if (seenKeys.has(`l:${key}`)) break;
        seenKeys.add(`l:${key}`);
        const ids = numericIds(section.logos);
        if (ids.length) {
          tasks.push(
            payload
              .find({
                collection: "logos",
                where: { and: [{ _status: { equals: "published" } }, { id: { in: ids } }] },
                limit: 50,
                depth: 2,
                overrideAccess: false,
              })
              .then((res) => {
                result.logosByKey[key] = res.docs;
              })
              .catch(() => {
                result.logosByKey[key] = [];
              }),
          );
        } else if (section.showAll) {
          tasks.push(
            payload
              .find({
                collection: "logos",
                where: { _status: { equals: "published" } },
                sort: "sortOrder",
                limit: 50,
                depth: 2,
                overrideAccess: false,
              })
              .then((res) => {
                result.logosByKey[key] = res.docs;
              })
              .catch(() => {
                result.logosByKey[key] = [];
              }),
          );
        } else {
          result.logosByKey[key] = [];
        }
        break;
      }
    }
  }

  if (neededMediaIds.size > 0) {
    tasks.push(
      payload
        .find({
          collection: "media",
          where: { id: { in: [...neededMediaIds] } },
          limit: neededMediaIds.size,
          depth: 0,
          overrideAccess: false,
        })
        .then((res) => {
          for (const doc of res.docs) {
            result.mediaById[String(doc.id)] = doc;
          }
        })
        .catch(() => {}),
    );
  }

  if (neededVideoIds.size > 0) {
    tasks.push(
      payload
        .find({
          collection: "videos",
          where: { id: { in: [...neededVideoIds] } },
          limit: neededVideoIds.size,
          depth: 2,
          overrideAccess: false,
        })
        .then((res) => {
          for (const doc of res.docs) {
            result.videoById[String(doc.id)] = doc;
          }
        })
        .catch(() => {}),
    );
  }

  await Promise.all(tasks);
  return result;
}
