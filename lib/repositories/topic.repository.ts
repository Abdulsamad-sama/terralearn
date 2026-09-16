import { prisma } from '@/lib/prisma';
import { TopicInput } from '@/lib/validations/content';

export async function getAllTopics() {
  return prisma.topic.findMany({
    orderBy: { name: 'asc' },
  });
}

export async function getTopicBySlug(slug: string) {
  return prisma.topic.findUnique({
    where: { slug },
  });
}

export async function createTopic(data: TopicInput) {
  return prisma.topic.create({
    data,
  });
}

export async function updateTopic(id: string, data: Partial<TopicInput>) {
  return prisma.topic.update({
    where: { id },
    data,
  });
}

export async function deleteTopic(id: string) {
  return prisma.topic.delete({ where: { id } });
}
