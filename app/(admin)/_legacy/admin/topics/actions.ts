"use server";

import { requireEditor } from "@/lib/_legacy/auth-check";
import { writeAudit } from "@/lib/_legacy/audit";
import {
  topicSchema,
  topicVideoAssignmentSchema,
  type TopicVideoAssignment,
} from "@/lib/validations/content";
import {
  saveTopicWithVideos,
  deleteTopicById,
  reorderTopics,
} from "@/lib/repositories/topic.repository";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/types/action-result";

// ---------------------------------------------------------------------------
// saveTopicAction
// ---------------------------------------------------------------------------

export async function saveTopicAction(
  data: unknown,
  videos: unknown,
  id?: string
): Promise<ActionResult<{ id: string }>> {
  const actorId = await requireEditor();

  const parsed = topicSchema.safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid topic data.",
        fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
      },
    };
  }

  const parsedVideos = topicVideoAssignmentSchema.safeParse(videos ?? []);
  if (!parsedVideos.success) {
    return {
      ok: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid video assignments.",
      },
    };
  }

  const result = await saveTopicWithVideos(parsed.data, parsedVideos.data, id);

  if (result.ok) {
    await writeAudit({
      actorId,
      action: id ? "topic.update" : "topic.create",
      entityType: "Topic",
      entityId: result.data.id,
      metadata: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        videoCount: parsedVideos.data.length,
      },
    });

    revalidatePath("/admin/topics");
    revalidatePath("/explore");
    if (parsed.data.slug) {
      revalidatePath(`/explore/topics/${parsed.data.slug}`);
    }
  }

  return result;
}

// ---------------------------------------------------------------------------
// deleteTopicAction
// ---------------------------------------------------------------------------

export async function deleteTopicAction(
  id: string,
  slug?: string
): Promise<ActionResult<void>> {
  const actorId = await requireEditor();

  const result = await deleteTopicById(id);

  if (result.ok) {
    await writeAudit({
      actorId,
      action: "topic.delete",
      entityType: "Topic",
      entityId: id,
      metadata: { slug: slug ?? null },
    });

    revalidatePath("/admin/topics");
    revalidatePath("/explore");
    if (slug) {
      revalidatePath(`/explore/topics/${slug}`);
    }
  }

  return result;
}

// ---------------------------------------------------------------------------
// reorderTopicsAction
// ---------------------------------------------------------------------------

export async function reorderTopicsAction(
  items: Array<{ id: string; sortOrder: number }>
): Promise<ActionResult<void>> {
  const actorId = await requireEditor();

  const result = await reorderTopics(items);

  if (result.ok) {
    await writeAudit({
      actorId,
      action: "topic.reorder",
      entityType: "Topic",
      entityId: "bulk",
      metadata: { count: items.length },
    });

    revalidatePath("/admin/topics");
    revalidatePath("/explore");
  }

  return result;
}

// Re-export type for client consumption
export type { TopicVideoAssignment };
