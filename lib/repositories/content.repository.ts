import { prisma } from '@/lib/prisma';
import { ContentInput } from '@/lib/validations/content';
import { ContentStatus } from '@prisma/client';

export async function getPublishedContent(filters?: { topicSlug?: string; featured?: boolean }) {
  return prisma.content.findMany({
    where: {
      status: 'PUBLISHED',
      ...(filters?.topicSlug && {
        topics: {
          some: { slug: filters.topicSlug },
        },
      }),
      ...(filters?.featured !== undefined && {
        featured: filters.featured,
      }),
    },
    include: { topics: true },
    orderBy: { publishedAt: 'desc' },
  });
}

export async function getFeaturedContent() {
  return getPublishedContent({ featured: true });
}

export async function getContentBySlug(slug: string) {
  return prisma.content.findFirst({
    where: { slug, status: 'PUBLISHED' },
    include: { topics: true },
  });
}

export async function getAllContent() {
  return prisma.content.findMany({
    include: { topics: true },
    orderBy: { createdAt: 'desc' },
  });
}

export async function createContent(data: ContentInput) {
  const { topicIds, ...rest } = data;
  return prisma.content.create({
    data: {
      ...rest,
      topics: topicIds ? { connect: topicIds.map(id => ({ id })) } : undefined,
    },
  });
}

export async function updateContent(id: string, data: Partial<ContentInput>) {
  const { topicIds, ...rest } = data;
  return prisma.content.update({
    where: { id },
    data: {
      ...rest,
      topics: topicIds ? { set: topicIds.map(id => ({ id })) } : undefined,
    },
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
