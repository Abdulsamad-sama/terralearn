"use server";

import { prisma } from "@/lib/prisma";
import { requireEditor } from "@/lib/auth-check";
import { revalidatePath } from "next/cache";

export async function saveTeamMember(data: {
  name: string;
  roleTitle: string | null;
  bio: string | null;
  photoUrl: string | null;
  socialUrl: string | null;
  sortOrder: number;
  published: boolean;
}, id?: string) {
  await requireEditor();

  if (!data.name) {
    return { success: false, error: "Name is required" };
  }

  try {
    if (id) {
      await prisma.teamMember.update({
        where: { id },
        data,
      });
    } else {
      await prisma.teamMember.create({
        data,
      });
    }
    
    revalidatePath("/admin/team");
    revalidatePath("/about"); // Assuming about page displays the team
    
    return { success: true };
  } catch (err: any) {
    console.error("Save team member error:", err);
    return { success: false, error: "Database error occurred" };
  }
}
