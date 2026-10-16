import "server-only";
import { prisma } from "@/lib/prisma";
import type { TopicInput, TopicVideoAssignment } from "@/lib/validations/content";
import type { ActionResult } from "@/types/action-result";
import type { Prisma } from "@prisma/client";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type TopicWithCounts = Prisma.TopicGetPayload<{
  include: {
    _count: { select: { contents: true } };
    cover: { select: { id: true; url: true; altText: true } };
  };
}>;

export type TopicWithVideos = Prisma.TopicGetPayload<{
  include: {
    cover: { select: { id: true; url: true; altText: true } };
    contents: {
      orderBy: { sortOrder: "asc" };
      include: {
        content: {
          select: {
            id: true;
            title: true;
            slug: true;
            status: true;
            coverMediaId: true;
            cover: { select: { url: true; altText: true } };
            externalVideo: { select: { provider: true; providerVideoId: true; isShort: true } };
            muxVideo: { select: { playbackId: true; status: true; thumbnailUrl: true } };
          };
        };
      };
    };
  };
}>;

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export async function getAllTopics(): Promise<TopicWithCounts[]> {
  return prisma.topic.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { contents: true } },
      cover: { select: { id: true, url: true, altText: true } },
    },
  });
}

export async function getTopicById(id: string): Promise<TopicWithVideos | null> {
  return prisma.topic.findUnique({
    where: { id },
    include: {
      cover: { select: { id: true, url: true, altText: true } },
      contents: {
        orderBy: { sortOrder: "asc" },
        include: {
          content: {
            select: {
              id: true,
              title: true,
              slug: true,
              status: true,
              coverMediaId: true,
              cover: { select: { url: true, altText: true } },
              externalVideo: { select: { provider: true, providerVideoId: true, isShort: true } },
              muxVideo: { select: { playbackId: true, status: true, thumbnailUrl: true } },
            },
          },
        },
      },
    },
  });
}

export async function getTopicBySlug(slug: string) {
  return prisma.topic.findUnique({
    where: { slug },
    include: {
      cover: { select: { id: true, url: true, altText: true } },
      contents: {
        where: {
          content: { status: "PUBLISHED", type: "VIDEO" },
        },
        orderBy: { sortOrder: "asc" },
        include: {
          content: {
            select: {
              id: true,
              title: true,
              slug: true,
              excerpt: true,
              ageMin: true,
              ageMax: true,
              publishedAt: true,
              cover: { select: { url: true, altText: true } },
              muxVideo: {
                select: { playbackId: true, thumbnailUrl: true, durationSeconds: true },
              },
              externalVideo: {
                select: { providerVideoId: true, isShort: true },
              },
            },
          },
        },
      },
    },
  });
}

// ---------------------------------------------------------------------------
// Mutations (return ActionResult<T>)
// ---------------------------------------------------------------------------

/**
 * Creates or updates a Topic and atomically syncs its ContentTopic assignments.
 * Video sortOrder is persisted on the ContentTopic join table.
 */
export async function saveTopicWithVideos(
  data: TopicInput,
  videos: TopicVideoAssignment,
  id?: string
): Promise<ActionResult<{ id: string }>> {
  try {
    const topic = await prisma.$transaction(async (tx) => {
      let saved: { id: string };

      if (id) {
        saved = await tx.topic.update({
          where: { id },
          data: {
            name: data.name,
            slug: data.slug,
            description: data.description,
            sortOrder: data.sortOrder,
            coverMediaId: data.coverMediaId ?? null,
          },
          select: { id: true },
        });
      } else {
        saved = await tx.topic.create({
          data: {
            name: data.name,
            slug: data.slug,
            description: data.description,
            sortOrder: data.sortOrder,
            coverMediaId: data.coverMediaId ?? null,
          },
          select: { id: true },
        });
      }

      // Sync ContentTopic rows: delete removed, upsert retained/new
      const incomingIds = videos.map((v) => v.contentId);

      // Delete rows not in the new list
      await tx.contentTopic.deleteMany({
        where: {
          topicId: saved.id,
          contentId: { notIn: incomingIds },
        },
      });

      // Upsert each assignment with its sort order
      for (const assignment of videos) {
        await tx.contentTopic.upsert({
          where: {
            contentId_topicId: {
              contentId: assignment.contentId,
              topicId: saved.id,
            },
          },
          create: {
            contentId: assignment.contentId,
            topicId: saved.id,
            sortOrder: assignment.sortOrder,
          },
          update: { sortOrder: assignment.sortOrder },
        });
      }

      return saved;
    });

    return { ok: true, data: { id: topic.id } };
  } catch (err: unknown) {
    console.error("[Topic] saveTopicWithVideos error:", err);
    if (
      err instanceof Error &&
      "code" in err &&
      (err as { code?: string }).code === "P2002"
    ) {
      return {
        ok: false,
        error: {
          code: "SLUG_CONFLICT",
          message: "A topic with this slug already exists.",
          fieldErrors: { slug: ["Slug is already in use."] },
        },
      };
    }
    return {
      ok: false,
      error: { code: "DB_ERROR", message: "Failed to save topic." },
    };
  }
}

export async function deleteTopicById(
  id: string
): Promise<ActionResult<void>> {
  try {
    await prisma.topic.delete({ where: { id } });
    return { ok: true, data: undefined };
  } catch (err: unknown) {
    console.error("[Topic] deleteTopicById error:", err);
    return {
      ok: false,
      error: { code: "DB_ERROR", message: "Failed to delete topic." },
    };
  }
}

/**
 * Bulk-reorders topics by updating their sortOrder values in a single transaction.
 */
export async function reorderTopics(
  items: Array<{ id: string; sortOrder: number }>
): Promise<ActionResult<void>> {
  try {
    await prisma.$transaction(
      items.map(({ id, sortOrder }) =>
        prisma.topic.update({ where: { id }, data: { sortOrder } })
      )
    );
    return { ok: true, data: undefined };
  } catch (err: unknown) {
    console.error("[Topic] reorderTopics error:", err);
    return {
      ok: false,
      error: { code: "DB_ERROR", message: "Failed to reorder topics." },
    };
  }
}
