"use server";

import { prisma } from "@/lib/prisma";
import { requireEditor } from "@/lib/auth-check";
import { revalidatePath } from "next/cache";

export async function savePage(data: {
  title: string;
  slug: string;
  body: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  published: boolean;
}, id?: string) {
  await requireEditor();

  // Basic validation
  if (!data.title || !data.slug) {
    return { success: false, error: "Title and slug are required" };
  }

  try {
    if (id) {
      await prisma.page.update({
        where: { id },
        data,
      });
    } else {
      await prisma.page.create({
        data,
      });
    }
    
    // Explicit cache invalidation
    revalidatePath("/admin/pages");
    revalidatePath(`/${data.slug}`);
    
    return { success: true };
  } catch (err: any) {
    console.error("Save page error:", err);
    if (err.code === 'P2002') {
      return { success: false, error: "Slug must be unique" };
    }
    return { success: false, error: "Database error occurred" };
  }
}
