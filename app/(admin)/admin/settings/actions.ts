"use server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-check";
import { revalidatePath } from "next/cache";

export async function saveSettings(data: Record<string, string>) {
  await requireAdmin();

  try {
    for (const [key, value] of Object.entries(data)) {
      await prisma.setting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });
    }
    
    revalidatePath("/", "layout");
    
    return { success: true };
  } catch (err: any) {
    console.error("Save settings error:", err);
    return { success: false, error: "Database error occurred" };
  }
}
