import { prisma } from '@/lib/prisma';
import { PageInput } from '@/lib/validations/content';

export async function getPublishedPageBySlug(slug: string) {
  return prisma.page.findFirst({
    where: { slug, status: 'PUBLISHED' },
  });
}

export async function getAllPages() {
  return prisma.page.findMany({
    orderBy: { createdAt: 'desc' },
  });
}

import type { Prisma } from '@prisma/client';

export async function createPage(data: PageInput) {
  const { sections, ...rest } = data;
  delete (rest as { published?: boolean }).published;
  return prisma.page.create({
    data: {
      ...rest,
      sections: (sections ?? undefined) as Prisma.InputJsonValue | undefined,
    },
  });
}

export async function updatePage(id: string, data: Partial<PageInput>) {
  const { sections, ...rest } = data;
  delete (rest as { published?: boolean }).published;
  return prisma.page.update({
    where: { id },
    data: {
      ...rest,
      ...(sections !== undefined && { sections: (sections ?? undefined) as Prisma.InputJsonValue }),
    },
  });
}

export async function deletePage(id: string) {
  return prisma.page.delete({ where: { id } });
}
