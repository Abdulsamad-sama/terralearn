"use server";

import { prisma } from "@/lib/prisma";
import { requireEditor } from "@/lib/_legacy/auth-check";
import { teamMemberSchema } from "@/lib/validations/content";
import { revalidatePath } from "next/cache";

export async function saveTeamMember(data: unknown, id?: string) {
  await requireEditor();

  const parsed = teamMemberSchema.safeParse(data);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0];
    return { success: false, error: firstError?.message ?? "Validation failed", details: parsed.error.flatten() };
  }

  try {
    if (id) {
      await prisma.teamMember.update({
        where: { id },
        data: parsed.data,
      });
    } else {
      await prisma.teamMember.create({
        data: parsed.data,
      });
    }

    revalidatePath("/admin/team");
    revalidatePath("/about");

    return { success: true };
  } catch (err: unknown) {
    console.error("Save team member error:", err);
    return { success: false, error: "Database error occurred" };
  }
}

export async function searchUsers(query: string) {
  await requireEditor();
  if (!query || query.length < 2) return [];

  const users = await prisma.user.findMany({
    where: {
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { email: { contains: query, mode: "insensitive" } },
      ],
    },
    select: { id: true, name: true, email: true },
    take: 10,
  });

  return users;
}
