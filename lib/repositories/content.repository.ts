import "server-only";
import { getPayload, type Where } from "payload";
import config from "@/payload.config";
import type { Category, Media, Video } from "@/payload-types";
import { ContentUnavailableError } from "@/lib/errors";

export type PublicVideo = Omit<Video, "categories" | "cover"> & {
  categories: Category[];
  cover: Media | null;
};

function populated<T>(value: number | null | T | undefined): T | null {
  return typeof value === "object" && value !== null ? value : null;
}

function toPublicVideo(video: Video): PublicVideo {
  return {
    ...video,
    categories: (video.categories ?? []).flatMap((entry) =>
      typeof entry === "object" && entry !== null ? [entry] : [],
    ),
    cover: populated(video.cover),
  };
}

export async function getPublishedContent(filters?: {
  categorySlug?: string;
  topicSlug?: string;
  featured?: boolean;
}): Promise<PublicVideo[]> {
  try {
    const payload = await getPayload({ config });
    const conditions: Where[] = [{ _status: { equals: "published" } }];
    const categorySlug = filters?.categorySlug ?? filters?.topicSlug;
    if (categorySlug) conditions.push({ "categories.slug": { equals: categorySlug } });
    if (filters?.featured !== undefined) conditions.push({ featured: { equals: filters.featured } });

    const result = await payload.find({
      collection: "videos",
      where: { and: conditions },
      depth: 2,
      limit: 250,
      pagination: false,
      overrideAccess: false,
      sort: "-updatedAt",
    });
    return result.docs.map(toPublicVideo);
  } catch (error) {
    console.error('Could not fetch published Payload videos from collection "videos".', error);
    throw new ContentUnavailableError("Could not fetch published videos", { cause: error });
  }
}

export async function getFeaturedContent(): Promise<PublicVideo[]> {
  return getPublishedContent({ featured: true });
}

export async function getContentBySlug(slug: string): Promise<PublicVideo | null> {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: "videos",
      where: {
        and: [
          { slug: { equals: slug } },
          { _status: { equals: "published" } },
        ],
      },
      depth: 2,
      limit: 1,
      overrideAccess: false,
    });
    const video = result.docs[0];
    return video ? toPublicVideo(video) : null;
  } catch (error) {
    console.error(`Could not fetch published Payload video "${slug}" from collection "videos".`, error);
    throw new ContentUnavailableError(`Could not fetch video "${slug}"`, { cause: error });
  }
}
