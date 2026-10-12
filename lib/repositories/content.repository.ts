import { prisma } from '@/lib/prisma';
import { ContentInput } from '@/lib/validations/content';
import type { Prisma } from '@prisma/client';

const defaultContentInclude = {
  topics: {
    include: {
      topic: true,
    },
  },
  muxVideo: true,
  cover: true,
  author: true,
};

export async function getPublishedContent(filters?: { topicSlug?: string; featured?: boolean }) {
  return prisma.content.findMany({
    where: {
      status: 'PUBLISHED',
      ...(filters?.topicSlug && {
        topics: {
          some: {
            topic: {
              slug: filters.topicSlug,
            },
          },
        },
      }),
      ...(filters?.featured !== undefined && {
        featured: filters.featured,
      }),
    },
    include: defaultContentInclude,
    orderBy: { publishedAt: 'desc' },
  });
}

export async function getFeaturedContent() {
  return getPublishedContent({ featured: true });
}

export async function getContentBySlug(slug: string) {
  return prisma.content.findFirst({
    where: { slug, status: 'PUBLISHED' },
    include: defaultContentInclude,
  });
}

export async function getAllContent() {
  return prisma.content.findMany({
    include: defaultContentInclude,
    orderBy: { createdAt: 'desc' },
  });
}

export async function createContent(data: ContentInput) {
  const { topicIds, ...rest } = data;
  delete rest.thumbnailUrl;
  delete rest.videoUrl;
  delete rest.durationSeconds;
  return prisma.content.create({
    data: {
      ...rest,
      topics: topicIds
        ? {
            create: topicIds.map((topicId) => ({
              topic: { connect: { id: topicId } },
            })),
          }
        : undefined,
    } as Prisma.ContentUncheckedCreateInput,
    include: defaultContentInclude,
  });
}

export async function updateContent(id: string, data: Partial<ContentInput>) {
  const { topicIds, ...rest } = data;
  delete rest.thumbnailUrl;
  delete rest.videoUrl;
  delete rest.durationSeconds;
  return prisma.content.update({
    where: { id },
    data: {
      ...rest,
      topics: topicIds
        ? {
            deleteMany: {},
            create: topicIds.map((topicId) => ({
              topic: { connect: { id: topicId } },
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
