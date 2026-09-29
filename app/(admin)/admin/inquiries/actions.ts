"use server";

import { requireEditor } from "@/lib/auth-check";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function updateInquiryStatus(inquiryId: string, status: string) {
  const session = await requireEditor();

  try {
    await prisma.inquiry.update({
      where: { id: inquiryId },
      data: { status },
    });
    
    // Log audit action
    await prisma.auditLog.create({
      data: {
        actorUserId: session.user.id,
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
