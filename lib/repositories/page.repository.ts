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

export async function createPage(data: PageInput) {
  return prisma.page.create({ data });
}

export async function updatePage(id: string, data: Partial<PageInput>) {
  return prisma.page.update({
    where: { id },
    data,
  });
}

export async function deletePage(id: string) {
  return prisma.page.delete({ where: { id } });
}
