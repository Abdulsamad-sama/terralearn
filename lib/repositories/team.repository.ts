import { prisma } from '@/lib/prisma';
import { TeamMemberInput } from '@/lib/validations/content';

export async function getPublishedTeamMembers() {
  return prisma.teamMember.findMany({
    where: { published: true },
    orderBy: { sortOrder: 'asc' },
    include: { user: true },
  });
}

export async function getAllTeamMembers() {
  return prisma.teamMember.findMany({
    orderBy: { sortOrder: 'asc' },
  });
}

export async function createTeamMember(data: TeamMemberInput) {
  return prisma.teamMember.create({ data });
}

export async function updateTeamMember(id: string, data: Partial<TeamMemberInput>) {
  return prisma.teamMember.update({
    where: { id },
    data,
  });
}

export async function deleteTeamMember(id: string) {
  return prisma.teamMember.delete({ where: { id } });
}
