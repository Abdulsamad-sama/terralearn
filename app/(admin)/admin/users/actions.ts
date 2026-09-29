"use server";

import { requireAdmin } from "@/lib/auth-check";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateUserRole(userId: string, role: "ADMIN" | "EDITOR" | "STUDENT" | "SCHOOL_ADMIN" | null) {
  const session = await requireAdmin();

  if (session.user.id === userId && role !== "ADMIN") {
    return { success: false, error: "You cannot demote yourself." };
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { role: role || null },
    });
    
    // Log audit action
    await prisma.auditLog.create({
      data: {
        actorUserId: session.user.id,
        action: "UPDATE_ROLE",
        entityType: "USER",
        entityId: userId,
        metadata: { role },
      }
    });

    revalidatePath("/admin/users");
    return { success: true };
  } catch (error) {
    console.error("Failed to update role:", error);
    return { success: false, error: "Failed to update user role." };
  }
}
