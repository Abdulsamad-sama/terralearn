"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

export async function markLessonComplete(formData: FormData) {
  const enrollmentId = formData.get("enrollmentId") as string;
  const lessonId = formData.get("lessonId") as string;

  if (!enrollmentId || !lessonId) return;

  const headersList = await headers();
  const session = await auth.api.getSession({
    headers: headersList,
  });

  if (!session) return;

  // Ensure this enrollment belongs to the user
  const enrollment = await prisma.enrollment.findFirst({
    where: {
      id: enrollmentId,
      userId: session.user.id
    },
    include: {
      program: true
    }
  });

  if (!enrollment) return;

  await prisma.lessonProgress.upsert({
    where: {
      enrollmentId_lessonId: {
        enrollmentId,
        lessonId
      }
    },
    update: {
      progressPercent: 100,
      completedAt: new Date()
    },
    create: {
      enrollmentId,
      lessonId,
      progressPercent: 100,
      completedAt: new Date()
    }
  });

  revalidatePath(`/program/${enrollment.program.slug}`);
  revalidatePath(`/program/${enrollment.program.slug}/lesson/[lessonSlug]`, 'page');
}
