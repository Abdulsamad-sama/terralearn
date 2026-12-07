import { prisma, type ParentLinkStatus } from "@terralearn/db";
import { generateParentInviteCode, hashInviteCode } from "./generators";
import { can, type LmsActor } from "./permissions";
import { checkLmsRateLimit, RateLimitExceededError } from "./rate-limit";

const GENERIC_LINK_REQUEST_RESPONSE = {
  ok: true as const,
  message:
    "If the learner code is valid, a link request has been submitted for approval.",
};

const PARENT_LINK_RATE_LIMIT = { windowSeconds: 300, max: 10 } as const;

const VALID_TRANSITIONS: Record<ParentLinkStatus, readonly ParentLinkStatus[]> = {
  PENDING: ["APPROVED", "REJECTED"],
  APPROVED: ["REVOKED"],
  REJECTED: ["PENDING"],
  REVOKED: ["PENDING"],
};

/**
 * Pure state-machine validator for ParentLink status transitions.
 */
export function canTransitionParentLink(
  from: ParentLinkStatus,
  to: ParentLinkStatus,
): boolean {
  return VALID_TRANSITIONS[from]?.includes(to) ?? false;
}

/**
 * Validates whether an invite code record can be redeemed at `now`.
 */
export function isInviteCodeRedeemable(
  invite: {
    expiresAt: Date;
    usedAt: Date | null;
    revokedAt: Date | null;
  } | null,
  now: Date = new Date(),
): boolean {
  if (!invite) return false;
  if (invite.revokedAt !== null) return false;
  if (invite.usedAt !== null) return false;
  if (invite.expiresAt.getTime() <= now.getTime()) return false;
  return true;
}

/**
 * Flow 1: Parent requests a link by learner code.
 *
 * Always returns the same generic response so callers cannot enumerate whether a
 * learner code exists. Rate-limited per parent user.
 */
export async function requestParentLinkByCode(args: {
  parentUserId: string;
  learnerCode: string;
}): Promise<{ ok: true; message: string }> {
  const rl = await checkLmsRateLimit(
    `parent-link:request:${args.parentUserId}`,
    PARENT_LINK_RATE_LIMIT,
  );
  if (!rl.allowed) {
    throw new RateLimitExceededError();
  }

  const normalizedCode = args.learnerCode.trim().toUpperCase();
  if (!normalizedCode) {
    return GENERIC_LINK_REQUEST_RESPONSE;
  }

  const profile = await prisma.learnerProfile.findUnique({
    where: { learnerCode: normalizedCode },
    select: { id: true },
  });

  if (!profile) {
    return GENERIC_LINK_REQUEST_RESPONSE;
  }

  const existing = await prisma.parentLink.findUnique({
    where: {
      parentUserId_learnerProfileId: {
        parentUserId: args.parentUserId,
        learnerProfileId: profile.id,
      },
    },
  });

  if (existing && (existing.status === "APPROVED" || existing.status === "PENDING")) {
    return GENERIC_LINK_REQUEST_RESPONSE;
  }

  await prisma.$transaction(async (tx) => {
    const link = existing
      ? await tx.parentLink.update({
          where: { id: existing.id },
          data: {
            status: "PENDING",
            method: "REQUEST",
            decidedByUserId: null,
            decidedAt: null,
          },
        })
      : await tx.parentLink.create({
          data: {
            parentUserId: args.parentUserId,
            learnerProfileId: profile.id,
            status: "PENDING",
            method: "REQUEST",
          },
        });

    await tx.lmsAuditLog.create({
      data: {
        actorUserId: args.parentUserId,
        action: "parent_link.requested",
        targetType: "ParentLink",
        targetId: link.id,
        metadata: { learnerProfileId: profile.id, method: "REQUEST" },
      },
    });
  });

  return GENERIC_LINK_REQUEST_RESPONSE;
}

/**
 * Approves, rejects, or revokes a ParentLink.
 * Only an active teacher or school admin managing that learner (or platform admin) may decide.
 */
export async function decideParentLink(args: {
  actor: LmsActor;
  parentLinkId: string;
  decision: "APPROVED" | "REJECTED" | "REVOKED";
}) {
  const link = await prisma.parentLink.findUnique({
    where: { id: args.parentLinkId },
    include: {
      learnerProfile: {
        include: {
          schoolEnrollments: { where: { leftAt: null }, select: { schoolId: true } },
          classEnrollments: { where: { leftAt: null }, select: { classId: true } },
        },
      },
    },
  });

  if (!link) {
    throw new Error("Parent link not found.");
  }

  const allowed = can(args.actor, "decide_parent_link", {
    type: "parent_link",
    learnerProfileId: link.learnerProfileId,
    schoolId: link.learnerProfile.schoolEnrollments[0]?.schoolId ?? null,
    classIds: link.learnerProfile.classEnrollments.map((c) => c.classId),
  });

  if (!allowed) {
    throw new Error("Forbidden: you do not have permission to decide this parent link.");
  }

  if (!canTransitionParentLink(link.status, args.decision)) {
    throw new Error(`Invalid parent link transition from ${link.status} to ${args.decision}.`);
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.parentLink.update({
      where: { id: link.id },
      data: {
        status: args.decision,
        decidedByUserId: args.actor.id,
        decidedAt: new Date(),
      },
    });

    await tx.lmsAuditLog.create({
      data: {
        actorUserId: args.actor.id,
        action: `parent_link.${args.decision.toLowerCase()}`,
        targetType: "ParentLink",
        targetId: updated.id,
        metadata: {
          previousStatus: link.status,
          nextStatus: args.decision,
          parentUserId: link.parentUserId,
          learnerProfileId: link.learnerProfileId,
        },
      },
    });

    return updated;
  });
}

/**
 * Creates a single-use, expiring, revocable parent invite code.
 * Stores only the SHA-256 hash; returns the raw code once.
 */
export async function createParentInviteCode(args: {
  actor: LmsActor;
  learnerProfileId: string;
  expiresInHours?: number;
}) {
  const profile = await prisma.learnerProfile.findUnique({
    where: { id: args.learnerProfileId },
    include: {
      schoolEnrollments: { where: { leftAt: null }, select: { schoolId: true } },
      classEnrollments: { where: { leftAt: null }, select: { classId: true } },
    },
  });

  if (!profile) {
    throw new Error("Learner not found.");
  }

  const allowed = can(args.actor, "create_invite_code", {
    type: "invite_code",
    learnerProfileId: profile.id,
    schoolId: profile.schoolEnrollments[0]?.schoolId ?? null,
    classIds: profile.classEnrollments.map((c) => c.classId),
  });

  if (!allowed) {
    throw new Error("Forbidden: you do not have permission to create an invite code for this learner.");
  }

  const rawCode = generateParentInviteCode();
  const codeHash = hashInviteCode(rawCode);
  const expiresAt = new Date(Date.now() + (args.expiresInHours ?? 72) * 3600 * 1000);

  const invite = await prisma.$transaction(async (tx) => {
    const created = await tx.parentInviteCode.create({
      data: {
        learnerProfileId: profile.id,
        codeHash,
        expiresAt,
        createdByUserId: args.actor.id,
      },
    });

    await tx.lmsAuditLog.create({
      data: {
        actorUserId: args.actor.id,
        action: "parent_invite.created",
        targetType: "ParentInviteCode",
        targetId: created.id,
        metadata: { learnerProfileId: profile.id, expiresAt: expiresAt.toISOString() },
      },
    });

    return created;
  });

  return {
    id: invite.id,
    code: rawCode,
    expiresAt: invite.expiresAt,
  };
}

/**
 * Flow 2: Parent redeems a single-use invite code to establish an APPROVED link.
 * Rate-limited and uniform-error to prevent enumeration.
 */
export async function redeemParentInviteCode(args: {
  parentUserId: string;
  code: string;
}) {
  const rl = await checkLmsRateLimit(
    `parent-link:redeem:${args.parentUserId}`,
    PARENT_LINK_RATE_LIMIT,
  );
  if (!rl.allowed) {
    throw new RateLimitExceededError();
  }

  const trimmed = args.code.trim();
  if (!trimmed) {
    throw new Error("Invalid or expired invite code.");
  }

  const codeHash = hashInviteCode(trimmed);
  const invite = await prisma.parentInviteCode.findUnique({
    where: { codeHash },
  });

  const now = new Date();
  if (!invite || !isInviteCodeRedeemable(invite, now)) {
    throw new Error("Invalid or expired invite code.");
  }

  return prisma.$transaction(async (tx) => {
    await tx.parentInviteCode.update({
      where: { id: invite.id },
      data: {
        usedAt: now,
        usedByParentId: args.parentUserId,
      },
    });

    const link = await tx.parentLink.upsert({
      where: {
        parentUserId_learnerProfileId: {
          parentUserId: args.parentUserId,
          learnerProfileId: invite.learnerProfileId,
        },
      },
      create: {
        parentUserId: args.parentUserId,
        learnerProfileId: invite.learnerProfileId,
        status: "APPROVED",
        method: "INVITE_CODE",
        decidedByUserId: invite.createdByUserId,
        decidedAt: now,
      },
      update: {
        status: "APPROVED",
        method: "INVITE_CODE",
        decidedByUserId: invite.createdByUserId,
        decidedAt: now,
      },
    });

    await tx.lmsAuditLog.create({
      data: {
        actorUserId: args.parentUserId,
        action: "parent_invite.redeemed",
        targetType: "ParentLink",
        targetId: link.id,
        metadata: {
          inviteCodeId: invite.id,
          learnerProfileId: invite.learnerProfileId,
        },
      },
    });

    return link;
  });
}

