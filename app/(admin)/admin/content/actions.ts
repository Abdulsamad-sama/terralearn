"use server";

import { requireRole } from "@/lib/auth-check";
import { contentSchema } from "@/lib/validations/content";
import { createContent, updateContent } from "@/lib/repositories/content.repository";
import { revalidatePath } from "next/cache";

export async function saveContent(data: unknown, id?: string) {
  await requireRole("ADMIN", "EDITOR");

  const parsed = contentSchema.safeParse(data);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return { success: false, error: firstIssue?.message || "Validation failed", details: parsed.error.flatten() };
  }

  try {
    if (id) {
      await updateContent(id, parsed.data);
    } else {
      await createContent(parsed.data);
    }
    
    // Explicit cache invalidation
    revalidatePath("/admin/content");
    revalidatePath("/explore");
    revalidatePath(`/explore/${parsed.data.slug}`);
    
    return { success: true };
  } catch (err: unknown) {
    console.error("Save content error:", err);
    if (err instanceof Error && 'code' in err && (err as { code?: string }).code === 'P2002') {
      return { success: false, error: "Slug must be unique" };
    }
    return { success: false, error: "Database error occurred" };
  }
}
