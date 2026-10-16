import "server-only";
import { prisma } from "@/lib/prisma";
import type { Prisma, ProgramType } from "@prisma/client";
import type { ActionResult } from "@/types/action-result";
import type { ProgramInput } from "@/lib/validations/content";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ProgramWithFlyer = Prisma.ProgramGetPayload<{
  include: {
    flyer: { select: { id: true; url: true; altText: true } };
  };
}>;

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export async function getAllPrograms(): Promise<ProgramWithFlyer[]> {
  return prisma.program.findMany({
    orderBy: [{ startsAt: "desc" }, { createdAt: "desc" }],
    include: {
      flyer: { select: { id: true, url: true, altText: true } },
    },
  });
}

export async function getProgramsByType(
  type: ProgramType
): Promise<ProgramWithFlyer[]> {
  return prisma.program.findMany({
    where: { type },
    orderBy: [{ startsAt: "desc" }, { createdAt: "desc" }],
    include: {
      flyer: { select: { id: true, url: true, altText: true } },
    },
  });
}

export async function getProgramById(
  id: string
): Promise<ProgramWithFlyer | null> {
  return prisma.program.findUnique({
    where: { id },
    include: {
      flyer: { select: { id: true, url: true, altText: true } },
    },
  });
}

// ---------------------------------------------------------------------------
// Mutations (ActionResult<T>)
// ---------------------------------------------------------------------------

export async function saveProgramRecord(
  data: ProgramInput,
  id?: string
): Promise<ActionResult<{ id: string; slug: string }>> {
  try {
    const programData: Prisma.ProgramUncheckedCreateInput = {
      title: data.title,
      slug: data.slug,
      type: data.type,
      description: data.description ?? null,
      targetAudience: data.targetAudience ?? null,
      launchText: data.launchText ?? null,
      startsAt: data.startsAt ?? null,
      endsAt: data.endsAt ?? null,
      ctaUrl: data.ctaUrl ?? null,
      ctaLabel: data.ctaLabel ?? null,
      flyerMediaId: data.flyerMediaId ?? null,
      published: data.published,
    };

    let result: { id: string; slug: string };

    if (id) {
      result = await prisma.program.update({
        where: { id },
        data: programData,
        select: { id: true, slug: true },
      });
    } else {
      result = await prisma.program.create({
        data: programData,
        select: { id: true, slug: true },
      });
    }

    return { ok: true, data: result };
  } catch (err: unknown) {
    console.error("[Program] saveProgramRecord error:", err);
    if (
      err instanceof Error &&
      "code" in err &&
      (err as { code?: string }).code === "P2002"
    ) {
      return {
        ok: false,
        error: {
          code: "SLUG_CONFLICT",
          message: "A program with this slug already exists.",
          fieldErrors: { slug: ["Slug is already in use."] },
        },
      };
    }
    return {
      ok: false,
      error: { code: "DB_ERROR", message: "Failed to save program." },
    };
  }
}

export async function deleteProgramById(
  id: string
): Promise<ActionResult<void>> {
  try {
    await prisma.program.delete({ where: { id } });
    return { ok: true, data: undefined };
  } catch (err: unknown) {
    console.error("[Program] deleteProgramById error:", err);
    return {
      ok: false,
      error: { code: "DB_ERROR", message: "Failed to delete program." },
    };
  }
}
