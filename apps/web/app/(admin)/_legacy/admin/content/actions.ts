// Legacy file — routes in this folder are inactive after Payload migration.
// These stub functions replace the removed Prisma-backed CRUD exports.
"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/_legacy/auth-check";
import { writeAudit } from "@/lib/_legacy/audit";
import { contentSchema } from "@/lib/validations/content";
// Stub replacements for removed Prisma CRUD functions.
// These throw at runtime but have proper return types so TypeScript is satisfied.
type ContentRecord = { id: string; slug: string; title: string; status: string; type: string };
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function createContent(..._args: unknown[]): Promise<ContentRecord> { throw new Error("Removed: use Payload CMS"); }
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function updateContent(..._args: unknown[]): Promise<ContentRecord> { throw new Error("Removed: use Payload CMS"); }
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function deleteContent(..._args: unknown[]): Promise<void> { throw new Error("Removed: use Payload CMS"); }
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function publishContent(..._args: unknown[]): Promise<void> { throw new Error("Removed: use Payload CMS"); }
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function unpublishContent(..._args: unknown[]): Promise<void> { throw new Error("Removed: use Payload CMS"); }
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/types/action-result";
import type { ContentStatus } from "@prisma/client";

// ─── Save (create or update) ─────────────────────────────────────────────────

export async function saveContentAction(
  data: unknown,
  id?: string
): Promise<ActionResult<{ id: string; slug: string }>> {
  const actorId = await requireRole("ADMIN", "EDITOR");

  const parsed = contentSchema.safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Please fix the highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
      },
    };
  }

  try {
    let record: { id: string; slug: string };
    if (id) {
      const updated = await updateContent(id, parsed.data);
      record = { id: updated.id, slug: updated.slug };
      await writeAudit({
        actorId,
        action: "content.update",
        entityType: "Content",
        entityId: updated.id,
        metadata: { title: updated.title, status: updated.status, type: updated.type },
      });
    } else {
      const created = await createContent(parsed.data);
      record = { id: created.id, slug: created.slug };
      await writeAudit({
        actorId,
        action: "content.create",
        entityType: "Content",
        entityId: created.id,
        metadata: { title: created.title, status: created.status, type: created.type },
      });
    }

    revalidatePath("/admin/content");
    revalidatePath("/admin/videos");
    revalidatePath("/explore");
    revalidatePath(`/explore/${record.slug}`);

    return { ok: true, data: record };
  } catch (err: unknown) {
    if (
      err instanceof Error &&
      "code" in err &&
      (err as { code?: string }).code === "P2002"
    ) {
      return {
        ok: false,
        error: {
          code: "DUPLICATE_SLUG",
          message: "A piece of content with this slug already exists.",
          fieldErrors: { slug: ["This slug is already taken."] },
        },
      };
    }
    console.error("[saveContentAction]", err);
    return {
      ok: false,
      error: { code: "SERVER_ERROR", message: "Something went wrong. Please try again." },
    };
  }
}

// ─── Publish ─────────────────────────────────────────────────────────────────

export async function publishContentAction(
  id: string
): Promise<ActionResult<void>> {
  const actorId = await requireRole("ADMIN", "EDITOR");

  try {
    await publishContent(id);
    await writeAudit({
      actorId,
      action: "content.publish",
      entityType: "Content",
      entityId: id,
    });

    revalidatePath("/admin/content");
    revalidatePath("/admin/videos");
    revalidatePath("/explore");

    return { ok: true, data: undefined };
  } catch {
    return { ok: false, error: { code: "SERVER_ERROR", message: "Failed to publish content." } };
  }
}

// ─── Unpublish ───────────────────────────────────────────────────────────────

export async function unpublishContentAction(
  id: string
): Promise<ActionResult<void>> {
  const actorId = await requireRole("ADMIN", "EDITOR");

  try {
    await unpublishContent(id);
    await writeAudit({
      actorId,
      action: "content.unpublish",
      entityType: "Content",
      entityId: id,
    });

    revalidatePath("/admin/content");
    revalidatePath("/admin/videos");
    revalidatePath("/explore");

    return { ok: true, data: undefined };
  } catch {
    return { ok: false, error: { code: "SERVER_ERROR", message: "Failed to unpublish content." } };
  }
}

// ─── Delete ──────────────────────────────────────────────────────────────────

export async function deleteContentAction(
  id: string
): Promise<ActionResult<void>> {
  const actorId = await requireRole("ADMIN");

  try {
    const content = await prisma.content.findUnique({ where: { id }, select: { title: true, type: true } });
    if (!content) {
      return { ok: false, error: { code: "NOT_FOUND", message: "Content not found." } };
    }

    await deleteContent(id);
    await writeAudit({
      actorId,
      action: "content.delete",
      entityType: "Content",
      entityId: id,
      metadata: { title: content.title, type: content.type },
    });

    revalidatePath("/admin/content");
    revalidatePath("/admin/videos");
    revalidatePath("/explore");

    return { ok: true, data: undefined };
  } catch {
    return { ok: false, error: { code: "SERVER_ERROR", message: "Failed to delete content." } };
  }
}

// ─── Change workflow status ───────────────────────────────────────────────────

export async function changeContentStatusAction(
  id: string,
  status: ContentStatus
): Promise<ActionResult<void>> {
  const actorId = await requireRole("ADMIN", "EDITOR");

  const allowedTransitions: ContentStatus[] = [
    "DRAFT",
    "READY_FOR_REVIEW",
    "CHANGES_REQUESTED",
    "PUBLISHED",
    "ARCHIVED",
  ];

  if (!allowedTransitions.includes(status)) {
    return { ok: false, error: { code: "INVALID_STATUS", message: "Invalid status transition." } };
  }

  try {
    await prisma.content.update({
      where: { id },
      data: {
        status,
        ...(status === "PUBLISHED" && { publishedAt: new Date() }),
      },
    });

    await writeAudit({
      actorId,
      action: "content.statusChange",
      entityType: "Content",
      entityId: id,
      metadata: { newStatus: status },
    });

    revalidatePath("/admin/content");
    revalidatePath("/admin/videos");
    revalidatePath("/explore");

    return { ok: true, data: undefined };
  } catch {
    return { ok: false, error: { code: "SERVER_ERROR", message: "Failed to change status." } };
  }
}
