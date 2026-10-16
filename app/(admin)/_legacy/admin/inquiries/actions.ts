"use server";

import { requireRole } from "@/lib/_legacy/auth-check";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type { InquiryStatus } from "@prisma/client";

export async function updateInquiryStatus(inquiryId: string, status: InquiryStatus) {
  const userId = await requireRole("ADMIN");

  try {
    await prisma.inquiry.update({
      where: { id: inquiryId },
      data: { status },
    });
    
    // Log audit action
    await prisma.auditLog.create({
      data: {
        actorId: userId,
        action: "UPDATE_INQUIRY_STATUS",
        entityType: "INQUIRY",
        entityId: inquiryId,
        metadata: { status },
      }
    });

    revalidatePath("/admin/inquiries");
    return { success: true };
  } catch (error) {
    console.error("Failed to update inquiry status:", error);
    return { success: false, error: "Failed to update inquiry status." };
  }
}
