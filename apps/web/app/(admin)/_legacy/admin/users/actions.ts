"use server";

import { requireRole } from "@/lib/_legacy/auth-check";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type { UserRole } from "@prisma/client";

export async function updateUserRole(userId: string, role: UserRole | null) {
  const currentUserId = await requireRole("ADMIN");

  if (currentUserId === userId && role !== "ADMIN") {
    return { success: false, error: "You cannot demote yourself." };
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { role },
    });
    
    // Log audit action
    await prisma.auditLog.create({
      data: {
        actorId: currentUserId,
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
