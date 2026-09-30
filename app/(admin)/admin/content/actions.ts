"use server";

import { prisma } from "@/lib/prisma";
import { requireEditor } from "@/lib/auth-check";
import { contentSchema } from "@/lib/validations/content";
import { revalidatePath } from "next/cache";

export async function saveContent(data: unknown, id?: string) {
// eslint-disable-next-line @typescript-eslint/no-unused-vars
  const session = await requireEditor();

  const parsed = contentSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: "Validation failed", details: parsed.error.flatten() };
  }

  const { topicIds, ...fields } = parsed.data;

  try {
    if (id) {
      await prisma.content.update({
        where: { id },
        data: {
          ...fields,
          topics: topicIds ? { set: topicIds.map((t) => ({ id: t })) } : undefined,
        },
      });
    } else {
      await prisma.content.create({
        data: {
          ...fields,
          topics: topicIds ? { connect: topicIds.map((t) => ({ id: t })) } : undefined,
        },
      });
    }
    
    // Explicit cache invalidation
    revalidatePath("/admin/content");
    revalidatePath("/explore");
    revalidatePath(`/explore/${fields.slug}`);
    
    return { success: true };
  } catch (err: unknown) {
    console.error("Save content error:", err);
    // basic unique constraint error handle for slug
    if (err instanceof Error && 'code' in err && (err as { code?: string }).code === 'P2002') {
      return { success: false, error: "Slug must be unique" };
    }
    return { success: false, error: "Database error occurred" };
  }
}
