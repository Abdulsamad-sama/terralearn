"use server";

import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-check";
import { programSchema } from "@/lib/validations/content";
import { revalidatePath } from "next/cache";

export async function saveProgram(data: unknown, id?: string) {
  await requireRole("ADMIN", "EDITOR");

  const parsed = programSchema.safeParse(data);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0];
    return { success: false, error: firstError?.message ?? "Validation failed", details: parsed.error.flatten() };
  }

  try {
    const programData = parsed.data;

    if (id) {
      await prisma.program.update({
        where: { id },
        data: programData,
      });
    } else {
      await prisma.program.create({
        data: programData,
      });
    }

    revalidatePath("/admin/programs");
    revalidatePath("/programs");
    revalidatePath(`/programs/${parsed.data.slug}`);

    return { success: true };
  } catch (err: unknown) {
    console.error("Save program error:", err);
    if (err instanceof Error && 'code' in err && (err as { code?: string }).code === "P2002") {
      return { success: false, error: "A program with this slug already exists" };
    }
    return { success: false, error: "Database error occurred" };
  }
}
