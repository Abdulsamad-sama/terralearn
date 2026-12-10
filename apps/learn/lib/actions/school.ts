"use server";

import { z } from "zod";
import {
  createSchoolTeacherInvite,
  redeemSchoolTeacherInvite,
  removeTeacherFromSchool,
  revokeSchoolTeacherInvite,
} from "@terralearn/lms";
import { requireLmsActor } from "./auth-helper";
import { toActionError, validationError, type ActionResult } from "./types";

const createInviteSchema = z.object({
  schoolId: z.string().trim().min(1, "School ID is required."),
  expiresInHours: z.number().int().min(1).max(720).optional(),
});

const revokeInviteSchema = z.object({
  inviteId: z.string().trim().min(1, "Invite ID is required."),
});

const redeemInviteSchema = z.object({
  code: z.string().trim().min(1, "Invite code is required."),
});

const removeTeacherSchema = z.object({
  schoolId: z.string().trim().min(1, "School ID is required."),
  teacherUserId: z.string().trim().min(1, "Teacher user ID is required."),
});

export async function createSchoolTeacherInviteAction(
  input: z.input<typeof createInviteSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof createSchoolTeacherInvite>>>> {
  const parsed = createInviteSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await createSchoolTeacherInvite({ actor, ...parsed.data });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function revokeSchoolTeacherInviteAction(
  input: z.input<typeof revokeInviteSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof revokeSchoolTeacherInvite>>>> {
  const parsed = revokeInviteSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await revokeSchoolTeacherInvite({ actor, ...parsed.data });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function redeemSchoolTeacherInviteAction(
  input: z.input<typeof redeemInviteSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof redeemSchoolTeacherInvite>>>> {
  const parsed = redeemInviteSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await redeemSchoolTeacherInvite({ actor, ...parsed.data });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function removeTeacherFromSchoolAction(
  input: z.input<typeof removeTeacherSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof removeTeacherFromSchool>>>> {
  const parsed = removeTeacherSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await removeTeacherFromSchool({ actor, ...parsed.data });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

