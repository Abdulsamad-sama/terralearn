"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function redeemAccessCode(code: string) {
  try {
    const headersList = await headers();
    const session = await auth.api.getSession({
      headers: headersList,
    });

    if (!session || !session.user) {
      return { success: false, error: "You must be logged in to redeem a code." };
    }

    const accessCode = await prisma.accessCode.findUnique({
      where: { codeHash: code },
      include: { school: true }
    });

    if (!accessCode || !accessCode.active) {
      return { success: false, error: "Invalid or expired access code." };
    }

    if (accessCode.maxUses !== null && accessCode.uses >= accessCode.maxUses) {
      return { success: false, error: "This access code has reached its maximum uses." };
    }

    if (accessCode.expiresAt && accessCode.expiresAt < new Date()) {
      return { success: false, error: "This access code has expired." };
    }

    const userId = session.user.id;

    // Execute in a transaction to ensure atomic updates
    await prisma.$transaction(async (tx) => {
      // 1. Update access code uses
      await tx.accessCode.update({
        where: { id: accessCode.id },
        data: { uses: { increment: 1 } }
      });

      // 2. Add SchoolMembership
      await tx.schoolMembership.upsert({
        where: {
          schoolId_userId: {
            schoolId: accessCode.schoolId,
            userId: userId
          }
        },
        update: {}, // Already a member, do nothing
        create: {
          schoolId: accessCode.schoolId,
          userId: userId,
          role: "STUDENT"
        }
      });

      // 3. Auto-enroll in "Environmental Heroes" for demo purposes
      const program = await tx.program.findUnique({
        where: { slug: 'environmental-heroes' }
      });

      if (program) {
        await tx.enrollment.upsert({
          where: {
            userId_programId: {
              userId: userId,
              programId: program.id
            }
          },
          update: {},
          create: {
            userId: userId,
            programId: program.id,
            status: "ACTIVE"
          }
        });
      }
    });

    return { success: true };
  } catch (error) {
    console.error("Redeem access code error:", error);
    return { success: false, error: "An unexpected error occurred." };
  }
}
