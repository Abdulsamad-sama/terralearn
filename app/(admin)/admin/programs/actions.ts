"use server";

import { prisma } from "@/lib/prisma";
import { requireEditor } from "@/lib/auth-check";
import { revalidatePath } from "next/cache";
import { Decimal } from "@prisma/client/runtime/library";

export async function saveProgram(data: {
  name: string;
  slug: string;
  description: string | null;
  status: string;
  price: string | null;
  currency: string | null;
}, id?: string) {
  await requireEditor();

  if (!data.name || !data.slug) {
    return { success: false, error: "Name and slug are required" };
  }

  const payload = {
    name: data.name,
    slug: data.slug,
    description: data.description,
    status: data.status,
    currency: data.currency,
    price: data.price ? parseFloat(data.price) : null,
  };

  try {
    if (id) {
      await prisma.program.update({
        where: { id },
        data: payload,
      });
    } else {
      await prisma.program.create({
        data: payload,
      });
    }
    
    revalidatePath("/admin/programs");
    revalidatePath("/programs");
    revalidatePath(`/programs/${data.slug}`);
    
    return { success: true };
  } catch (err: any) {
    console.error("Save program error:", err);
    if (err.code === 'P2002') {
      return { success: false, error: "Slug must be unique" };
    }
    return { success: false, error: "Database error occurred" };
  }
}
