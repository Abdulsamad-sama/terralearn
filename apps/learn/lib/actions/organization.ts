"use server";

import { z } from "zod";
import {
  createOrganizationTeacherInvite,
  redeemOrganizationTeacherInvite,
  removeTeacherFromOrganization,
  revokeOrganizationTeacherInvite,
} from "@terralearn/lms";
import { requireLmsActor } from "./auth-helper";
import { toActionError, validationError, type ActionResult } from "./types";

const createOrganizationInviteSchema = z.object({
  organizationId: z.string().trim().min(1, "Organization ID is required."),
  expiresInHours: z.number().int().min(1).max(720).optional(),
});

const revokeOrganizationInviteSchema = z.object({
  inviteId: z.string().trim().min(1, "Invite ID is required."),
});

const redeemOrganizationInviteSchema = z.object({
  code: z.string().trim().min(1, "Invite code is required."),
});

const removeOrganizationTeacherSchema = z.object({
  organizationId: z.string().trim().min(1, "Organization ID is required."),
  teacherUserId: z.string().trim().min(1, "Teacher user ID is required."),
});

export async function createOrganizationTeacherInviteAction(
  input: z.input<typeof createOrganizationInviteSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof createOrganizationTeacherInvite>>>> {
  const parsed = createOrganizationInviteSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await createOrganizationTeacherInvite({
      actor,
      schoolId: parsed.data.organizationId,
      expiresInHours: parsed.data.expiresInHours,
    });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function revokeOrganizationTeacherInviteAction(
  input: z.input<typeof revokeOrganizationInviteSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof revokeOrganizationTeacherInvite>>>> {
  const parsed = revokeOrganizationInviteSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await revokeOrganizationTeacherInvite({
      actor,
      inviteId: parsed.data.inviteId,
    });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function redeemOrganizationTeacherInviteAction(
  input: z.input<typeof redeemOrganizationInviteSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof redeemOrganizationTeacherInvite>>>> {
  const parsed = redeemOrganizationInviteSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await redeemOrganizationTeacherInvite({
      actor,
      code: parsed.data.code,
    });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function removeTeacherFromOrganizationAction(
  input: z.input<typeof removeOrganizationTeacherSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof removeTeacherFromOrganization>>>> {
  const parsed = removeOrganizationTeacherSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await removeTeacherFromOrganization({
      actor,
      schoolId: parsed.data.organizationId,
      teacherUserId: parsed.data.teacherUserId,
    });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

