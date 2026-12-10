"use server";

import { z } from "zod";
import {
  archiveClass,
  createClass,
  listClasses,
  reassignClassOwner,
  renameClass,
} from "@terralearn/lms";
import { requireLmsActor } from "./auth-helper";
import { toActionError, validationError, type ActionResult } from "./types";

const createClassSchema = z.object({
  name: z.string().trim().min(1, "Class name is required.").max(120),
  schoolId: z.string().trim().min(1).nullable().optional(),
});

const renameClassSchema = z.object({
  classId: z.string().trim().min(1, "Class ID is required."),
  name: z.string().trim().min(1, "Class name is required.").max(120),
});

const archiveClassSchema = z.object({
  classId: z.string().trim().min(1, "Class ID is required."),
});

const listClassesSchema = z.object({
  includeArchived: z.boolean().optional(),
});

const reassignClassOwnerSchema = z.object({
  classId: z.string().trim().min(1, "Class ID is required."),
  newOwnerTeacherId: z.string().trim().min(1, "New owner teacher ID is required."),
});

export async function createClassAction(
  input: z.input<typeof createClassSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof createClass>>>> {
  const parsed = createClassSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await createClass({ actor, ...parsed.data });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function renameClassAction(
  input: z.input<typeof renameClassSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof renameClass>>>> {
  const parsed = renameClassSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await renameClass({ actor, ...parsed.data });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function archiveClassAction(
  input: z.input<typeof archiveClassSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof archiveClass>>>> {
  const parsed = archiveClassSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await archiveClass({ actor, ...parsed.data });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function listClassesAction(
  input: z.input<typeof listClassesSchema> = {},
): Promise<ActionResult<Awaited<ReturnType<typeof listClasses>>>> {
  const parsed = listClassesSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await listClasses({ actor, ...parsed.data });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function reassignClassOwnerAction(
  input: z.input<typeof reassignClassOwnerSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof reassignClassOwner>>>> {
  const parsed = reassignClassOwnerSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await reassignClassOwner({ actor, ...parsed.data });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

