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
    const { lessons, ...programData } = parsed.data;

    if (id) {
      await prisma.program.update({
        where: { id },
        data: {
          ...programData,
          // Update lessons
          lessons: {
            deleteMany: {
              id: {
                notIn: lessons?.map((l) => l.id).filter(Boolean) as string[] || [],
              }
            },
            create: lessons?.filter(l => !l.id).map(lesson => ({
              title: lesson.title,
              slug: lesson.slug,
              description: lesson.description,
              content: lesson.content,
              videoUrl: lesson.videoUrl,
              published: lesson.published,
              orderIndex: lesson.orderIndex,
            })) || [],
            update: lessons?.filter(l => l.id).map(lesson => ({
              where: { id: lesson.id },
              data: {
                title: lesson.title,
                slug: lesson.slug,
                description: lesson.description,
                content: lesson.content,
                videoUrl: lesson.videoUrl,
                published: lesson.published,
                orderIndex: lesson.orderIndex,
              }
            })) || [],
          }
        },
      });
    } else {
      await prisma.program.create({
        data: {
          ...programData,
          lessons: {
            create: lessons?.map(lesson => ({
                title: lesson.title,
                slug: lesson.slug,
                description: lesson.description,
                content: lesson.content,
                videoUrl: lesson.videoUrl,
                published: lesson.published,
                orderIndex: lesson.orderIndex,
            })) || []
          }
        },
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
