"use server";

import { prisma } from "@/lib/prisma";
import { requireEditor } from "@/lib/auth-check";
import { revalidatePath } from "next/cache";

export async function saveTopic(data: {
  name: string;
  slug: string;
  description: string | null;
}, id?: string) {
  await requireEditor();

  if (!data.name || !data.slug) {
    return { success: false, error: "Name and slug are required" };
  }

  try {
    if (id) {
      await prisma.topic.update({
        where: { id },
        data,
      });
    } else {
      await prisma.topic.create({
        data,
      });
    }
    
    revalidatePath("/admin/topics");
    revalidatePath("/explore");
    
    return { success: true };
  } catch (err: any) {
    console.error("Save topic error:", err);
    if (err.code === 'P2002') {
      return { success: false, error: "Slug must be unique" };
    }
    return { success: false, error: "Database error occurred" };
  }
}
