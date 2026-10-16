"use server";

import { requireEditor } from "@/lib/_legacy/auth-check";
import { pageSchema } from "@/lib/validations/content";
import { createPage, updatePage } from "@/lib/repositories/page.repository";
import { revalidatePath } from "next/cache";

export async function savePage(data: unknown, id?: string) {
  await requireEditor();

  const parsed = pageSchema.safeParse(data);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0];
    return { success: false, error: firstError?.message ?? "Validation failed", details: parsed.error.flatten() };
  }

  try {
    if (id) {
      await updatePage(id, parsed.data);
    } else {
      await createPage(parsed.data);
    }

    revalidatePath("/admin/pages");
    revalidatePath(`/pages/${parsed.data.slug}`);

    return { success: true };
  } catch (err: unknown) {
    console.error("Save page error:", err);
    if (err instanceof Error && 'code' in err && (err as { code?: string }).code === "P2002") {
      return { success: false, error: "A page with this slug already exists" };
    }
    return { success: false, error: "Database error occurred" };
  }
}
