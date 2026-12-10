"use server";

import { z } from "zod";
import {
  createParentInviteCode,
  decideParentLink,
  redeemParentInviteCode,
  requestParentLinkByCode,
} from "@terralearn/lms";
import { requireLmsActor } from "./auth-helper";
import { toActionError, validationError, type ActionResult } from "./types";

const requestLinkSchema = z.object({
  learnerCode: z.string().trim().min(1, "Learner code is required."),
});

const decideLinkSchema = z.object({
  parentLinkId: z.string().trim().min(1, "Parent link ID is required."),
  decision: z.enum(["APPROVED", "REJECTED", "REVOKED"]),
});

const createInviteSchema = z.object({
  learnerProfileId: z.string().trim().min(1, "Learner profile ID is required."),
  expiresInHours: z.number().int().min(1).max(720).optional(),
});

const redeemInviteSchema = z.object({
  code: z.string().trim().min(1, "Invite code is required."),
});

export async function requestParentLinkByCodeAction(
  input: z.input<typeof requestLinkSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof requestParentLinkByCode>>>> {
  const parsed = requestLinkSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await requestParentLinkByCode({
      parentUserId: actor.id,
      learnerCode: parsed.data.learnerCode,
    });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function decideParentLinkAction(
  input: z.input<typeof decideLinkSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof decideParentLink>>>> {
  const parsed = decideLinkSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await decideParentLink({ actor, ...parsed.data });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function createParentInviteCodeAction(
  input: z.input<typeof createInviteSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof createParentInviteCode>>>> {
  const parsed = createInviteSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await createParentInviteCode({ actor, ...parsed.data });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function redeemParentInviteCodeAction(
  input: z.input<typeof redeemInviteSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof redeemParentInviteCode>>>> {
  const parsed = redeemInviteSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await redeemParentInviteCode({
      parentUserId: actor.id,
      code: parsed.data.code,
    });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

