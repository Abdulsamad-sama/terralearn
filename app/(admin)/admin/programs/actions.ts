"use server";

import { prisma } from "@/lib/prisma";
import { requireEditor } from "@/lib/auth-check";
import { programSchema } from "@/lib/validations/content";
import { revalidatePath } from "next/cache";

export async function saveProgram(data: unknown, id?: string) {
  await requireEditor();

  const parsed = programSchema.safeParse(data);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0];
    return { success: false, error: firstError?.message ?? "Validation failed", details: parsed.error.flatten() };
  }

  try {
    if (id) {
      await prisma.program.update({
        where: { id },
        data: parsed.data,
      });
    } else {
      await prisma.program.create({
        data: parsed.data,
      });
    }

    revalidatePath("/admin/programs");
    revalidatePath("/programs");
    revalidatePath(`/programs/${parsed.data.slug}`);

    return { success: true };
  } catch (err: any) {
    console.error("Save program error:", err);
    if (err.code === "P2002") {
      return { success: false, error: "A program with this slug already exists" };
    }
    return { success: false, error: "Database error occurred" };
  }
}
