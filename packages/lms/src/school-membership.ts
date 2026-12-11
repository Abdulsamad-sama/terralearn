import { prisma } from "@terralearn/db";
import {
  can,
  checkLmsRateLimit,
  generateParentInviteCode,
  hashInviteCode,
  RateLimitExceededError,
  type LmsActor,
} from "@terralearn/auth";

const TEACHER_INVITE_RATE_LIMIT = { windowSeconds: 300, max: 10 } as const;

export function isTeacherInviteRedeemable(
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
 * School admin creates a single-use, expiring teacher invite code.
 * Stores only the SHA-256 hash; returns the raw code once.
 */
export async function createSchoolTeacherInvite(args: {
  actor: LmsActor;
  schoolId: string;
  expiresInHours?: number;
}) {
  const allowed = can(args.actor, "manage_members", {
    type: "school_membership",
    schoolId: args.schoolId,
  });
  if (!allowed) {
    throw new Error("Forbidden: you do not have permission to invite teachers to this school.");
  }

  const rawCode = generateParentInviteCode();
  const codeHash = hashInviteCode(rawCode);
  const expiresAt = new Date(Date.now() + (args.expiresInHours ?? 168) * 3600 * 1000);

  const invite = await prisma.$transaction(async (tx) => {
    const created = await tx.schoolTeacherInvite.create({
      data: {
        schoolId: args.schoolId,
        codeHash,
        expiresAt,
        createdByUserId: args.actor.id,
      },
    });

    await tx.lmsAuditLog.create({
      data: {
        actorUserId: args.actor.id,
        action: "school_teacher_invite.created",
        targetType: "SchoolTeacherInvite",
        targetId: created.id,
        metadata: { schoolId: args.schoolId, expiresAt: expiresAt.toISOString() },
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
 * School admin revokes an unused teacher invite code.
 */
export async function revokeSchoolTeacherInvite(args: {
  actor: LmsActor;
  inviteId: string;
}) {
  const invite = await prisma.schoolTeacherInvite.findUnique({
    where: { id: args.inviteId },
  });
  if (!invite) {
    throw new Error("Teacher invite not found.");
  }

  const allowed = can(args.actor, "manage_members", {
    type: "school_membership",
    schoolId: invite.schoolId,
  });
  if (!allowed) {
    throw new Error("Forbidden: you do not have permission to revoke this invite.");
  }

  if (invite.usedAt) {
    throw new Error("This invite code has already been used.");
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.schoolTeacherInvite.update({
      where: { id: invite.id },
      data: { revokedAt: invite.revokedAt ?? new Date() },
    });

    await tx.lmsAuditLog.create({
      data: {
        actorUserId: args.actor.id,
        action: "school_teacher_invite.revoked",
        targetType: "SchoolTeacherInvite",
        targetId: updated.id,
        metadata: { schoolId: invite.schoolId },
      },
    });

    return updated;
  });
}

/**
 * A TEACHER with no existing school membership redeems a school invite code.
 * Moves their independent classes (schoolId = null) to the school and
 * enrolls active learners in those classes into the school.
 */
export async function redeemSchoolTeacherInvite(args: {
  actor: LmsActor;
  code: string;
}) {
  if (args.actor.role !== "TEACHER") {
    throw new Error("Only teachers can redeem a school teacher invite code.");
  }
  if (args.actor.schoolMembership) {
    throw new Error("You already belong to a school.");
  }

  const rl = await checkLmsRateLimit(
    `school-teacher-invite:redeem:${args.actor.id}`,
    TEACHER_INVITE_RATE_LIMIT,
  );
  if (!rl.allowed) {
    throw new RateLimitExceededError();
  }

  const trimmed = args.code.trim();
  if (!trimmed) {
    throw new Error("Invalid or expired invite code.");
  }

  const codeHash = hashInviteCode(trimmed);
  const invite = await prisma.schoolTeacherInvite.findUnique({
    where: { codeHash },
  });

  const now = new Date();
  if (!invite || !isTeacherInviteRedeemable(invite, now)) {
    throw new Error("Invalid or expired invite code.");
  }

  return prisma.$transaction(async (tx) => {
    const existingMembership = await tx.schoolMembership.findUnique({
      where: { userId: args.actor.id },
      select: { id: true },
    });
    if (existingMembership) {
      throw new Error("You already belong to a school.");
    }

    await tx.schoolTeacherInvite.update({
      where: { id: invite.id },
      data: { usedAt: now, usedByUserId: args.actor.id },
    });

    const membership = await tx.schoolMembership.create({
      data: {
        userId: args.actor.id,
        schoolId: invite.schoolId,
        role: "TEACHER",
      },
    });

    // Find independent classes owned by this teacher
    const independentClasses = await tx.class.findMany({
      where: { ownerTeacherId: args.actor.id, schoolId: null },
      select: {
        id: true,
        learners: {
          where: { leftAt: null },
          select: { learnerProfileId: true },
        },
      },
    });

    if (independentClasses.length > 0) {
      await tx.class.updateMany({
        where: {
          id: { in: independentClasses.map((c) => c.id) },
          ownerTeacherId: args.actor.id,
          schoolId: null,
        },
        data: { schoolId: invite.schoolId },
      });

      const activeLearnerIds = Array.from(
        new Set(independentClasses.flatMap((c) => c.learners.map((l) => l.learnerProfileId))),
      );

      if (activeLearnerIds.length > 0) {
        const existingEnrollments = await tx.learnerSchoolEnrollment.findMany({
          where: {
            schoolId: invite.schoolId,
            learnerProfileId: { in: activeLearnerIds },
            leftAt: null,
          },
          select: { learnerProfileId: true },
        });
        const alreadyEnrolled = new Set(existingEnrollments.map((e) => e.learnerProfileId));
        const toEnroll = activeLearnerIds.filter((id) => !alreadyEnrolled.has(id));

        if (toEnroll.length > 0) {
          await tx.learnerSchoolEnrollment.createMany({
            data: toEnroll.map((learnerProfileId) => ({
              learnerProfileId,
              schoolId: invite.schoolId,
              joinedAt: now,
            })),
          });
        }
      }
    }

    await tx.lmsAuditLog.create({
      data: {
        actorUserId: args.actor.id,
        action: "school_teacher_invite.redeemed",
        targetType: "SchoolMembership",
        targetId: membership.id,
        metadata: {
          schoolId: invite.schoolId,
          inviteId: invite.id,
          movedClassCount: independentClasses.length,
        },
      },
    });

    return membership;
  });
}

/**
 * School admin removes a teacher from their school.
 * Refuses if the teacher still owns non-archived classes in the school.
 * Ends the membership and leaves all learner history intact.
 */
export async function removeTeacherFromSchool(args: {
  actor: LmsActor;
  schoolId: string;
  teacherUserId: string;
}) {
  const allowed = can(args.actor, "manage_members", {
    type: "school_membership",
    schoolId: args.schoolId,
  });
  if (!allowed) {
    throw new Error("Forbidden: you do not have permission to remove members from this school.");
  }

  const membership = await prisma.schoolMembership.findUnique({
    where: { userId: args.teacherUserId },
  });
  if (!membership || membership.schoolId !== args.schoolId) {
    throw new Error("Teacher membership not found in this school.");
  }
  if (membership.role !== "TEACHER") {
    throw new Error("Only teacher memberships can be removed with this action.");
  }

  const ownedClassCount = await prisma.class.count({
    where: {
      schoolId: args.schoolId,
      ownerTeacherId: args.teacherUserId,
      archivedAt: null,
    },
  });
  if (ownedClassCount > 0) {
    throw new Error("Reassign this teacher's classes before removing them from the school.");
  }

  return prisma.$transaction(async (tx) => {
    await tx.schoolMembership.delete({
      where: { id: membership.id },
    });

    await tx.lmsAuditLog.create({
      data: {
        actorUserId: args.actor.id,
        action: "school_membership.teacher_removed",
        targetType: "SchoolMembership",
        targetId: membership.id,
        metadata: {
          schoolId: args.schoolId,
          teacherUserId: args.teacherUserId,
        },
      },
    });

    return { removed: true as const, teacherUserId: args.teacherUserId };
  });
}

