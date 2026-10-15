import { prisma } from '@/lib/prisma';
import type { ContentInput } from '@/lib/validations/content';
import type { Prisma } from '@prisma/client';
import "server-only";
import { getPayload, type Where } from "payload";
import config from "@/payload.config";
import type { Category, Media, Video } from "@/payload-types";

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

const defaultContentInclude = {
  topics: {
    include: {
      topic: true,
    },
    orderBy: {
      sortOrder: "asc" as const,
    },
  },
  muxVideo: true,
  externalVideo: true,
  cover: true,
  author: true,
};

export async function getPublishedContent(filters?: { categorySlug?: string; topicSlug?: string; featured?: boolean }): Promise<PublicVideo[]> {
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
    console.error("Could not fetch published Payload videos; using an empty result.", error);
    return [];
  }
}

export async function getFeaturedContent() {
  return getPublishedContent({ featured: true });
}

export async function getContentBySlug(slug: string) {
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: "videos",
      where: { and: [{ slug: { equals: slug } }, { _status: { equals: "published" } }] },
      depth: 2,
      limit: 1,
      overrideAccess: false,
    });
    const video = result.docs[0];
    return video ? toPublicVideo(video) : null;
  } catch (error) {
    console.error("Could not fetch the published Payload video.", error);
    return null;
  }
}

export async function getAllContent() {
  return prisma.content.findMany({
    include: defaultContentInclude,
    orderBy: { createdAt: 'desc' },
  });
}

export async function createContent(data: ContentInput) {
  const { topicIds, ...rest } = data;
  return prisma.content.create({
    data: {
      ...rest,
      topics: topicIds
        ? {
            create: topicIds.map((topicId, index) => ({
              topic: { connect: { id: topicId } },
              sortOrder: index,
            })),
          }
        : undefined,
    } as Prisma.ContentUncheckedCreateInput,
    include: defaultContentInclude,
  });
}

export async function updateContent(id: string, data: Partial<ContentInput>) {
  const { topicIds, ...rest } = data;
  return prisma.content.update({
    where: { id },
    data: {
      ...rest,
      topics: topicIds
        ? {
            deleteMany: {},
            create: topicIds.map((topicId, index) => ({
              topic: { connect: { id: topicId } },
              sortOrder: index,
            })),
          }
        : undefined,
    } as Prisma.ContentUncheckedUpdateInput,
    include: defaultContentInclude,
  });
}

export async function deleteContent(id: string) {
  return prisma.content.delete({ where: { id } });
}

export async function publishContent(id: string) {
  return prisma.content.update({
    where: { id },
    data: {
      status: 'PUBLISHED',
      publishedAt: new Date(),
    },
  });
}

export async function unpublishContent(id: string) {
  return prisma.content.update({
    where: { id },
    data: {
      status: 'ARCHIVED',
    },
  });
}

export async function featureContent(id: string, featured: boolean) {
  return prisma.content.update({
    where: { id },
    data: { featured },
  });
}
