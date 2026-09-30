"use server";

import { prisma } from "@/lib/prisma";
import { requireEditor } from "@/lib/auth-check";
import { topicSchema } from "@/lib/validations/content";
import { revalidatePath } from "next/cache";

export async function saveTopic(data: unknown, id?: string) {
  await requireEditor();

  const parsed = topicSchema.safeParse(data);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0];
    return { success: false, error: firstError?.message ?? "Validation failed", details: parsed.error.flatten() };
  }

  try {
    if (id) {
      await prisma.topic.update({
        where: { id },
        data: parsed.data,
      });
    } else {
      await prisma.topic.create({
        data: parsed.data,
      });
    }

    revalidatePath("/admin/topics");
    revalidatePath("/explore");

    return { success: true };
  } catch (err: unknown) {
    console.error("Save topic error:", err);
    if (err instanceof Error && 'code' in err && (err as { code?: string }).code === "P2002") {
      return { success: false, error: "A topic with this slug already exists" };
    }
    return { success: false, error: "Database error occurred" };
  }
}
