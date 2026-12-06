"use server";

import { requireEditor } from "@/lib/_legacy/auth-check";
import { writeAudit } from "@/lib/_legacy/audit";
import { programSchema } from "@/lib/validations/content";
import {
  saveProgramRecord,
  deleteProgramById,
} from "@/lib/repositories/program.repository";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/types/action-result";

// ---------------------------------------------------------------------------
// saveProgramAction
// ---------------------------------------------------------------------------

export async function saveProgramAction(
  data: unknown,
  id?: string
): Promise<ActionResult<{ id: string; slug: string }>> {
  const actorId = await requireEditor();

  const parsed = programSchema.safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid program data.",
        fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
      },
    };
  }

  const result = await saveProgramRecord(parsed.data, id);

  if (result.ok) {
    await writeAudit({
      actorId,
      action: id ? "program.update" : "program.create",
      entityType: "Program",
      entityId: result.data.id,
      metadata: {
        type: parsed.data.type,
        slug: result.data.slug,
        published: parsed.data.published,
      },
    });

    revalidatePath("/admin/programs");
    revalidatePath("/courses");
    revalidatePath("/");
  }

  return result;
}

// ---------------------------------------------------------------------------
// deleteProgramAction
// ---------------------------------------------------------------------------

export async function deleteProgramAction(
  id: string,
  slug?: string
): Promise<ActionResult<void>> {
  const actorId = await requireEditor();

  const result = await deleteProgramById(id);

  if (result.ok) {
    await writeAudit({
      actorId,
      action: "program.delete",
      entityType: "Program",
      entityId: id,
      metadata: { slug: slug ?? null },
    });

    revalidatePath("/admin/programs");
    revalidatePath("/courses");
    revalidatePath("/");
  }

  return result;
}
