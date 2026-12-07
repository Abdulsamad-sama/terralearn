import { hashPassword } from "better-auth/crypto";
import { prisma } from "@terralearn/db";
import { generateTempPassword } from "./generators";
import { can, type LmsActor } from "./permissions";

export interface ResetLearnerPasswordResult {
  learnerProfileId: string;
  learnerUserId: string;
  temporaryPassword: string;
}

/**
 * Resets a managed learner's password to a newly generated one-time temporary password,
 * sets `mustChangePassword = true`, revokes all active sessions, and writes an audit log.
 */
export async function resetLearnerPassword(args: {
  actor: LmsActor;
  learnerProfileId: string;
}): Promise<ResetLearnerPasswordResult> {
  const { actor, learnerProfileId } = args;

  const profile = await prisma.learnerProfile.findUnique({
    where: { id: learnerProfileId },
    include: {
      schoolEnrollments: {
        where: { leftAt: null },
        select: { schoolId: true },
      },
      classEnrollments: {
        where: { leftAt: null },
        select: { classId: true },
      },
    },
  });

  if (!profile) {
    throw new Error("Learner not found.");
  }

  const activeSchoolId = profile.schoolEnrollments[0]?.schoolId ?? null;
  const activeClassIds = profile.classEnrollments.map((c) => c.classId);

  const allowed = can(actor, "reset_password", {
    type: "learner",
    learnerProfileId: profile.id,
    userId: profile.userId,
    schoolId: activeSchoolId,
    classIds: activeClassIds,
  });

  if (!allowed) {
    throw new Error("Forbidden: you do not have permission to reset this learner's password.");
  }

  const temporaryPassword = generateTempPassword(12);
  const passwordHash = await hashPassword(temporaryPassword);

  await prisma.$transaction(async (tx) => {
    const credentialAccount = await tx.account.findFirst({
      where: { userId: profile.userId, providerId: "credential" },
      select: { id: true },
    });

    if (credentialAccount) {
      await tx.account.update({
        where: { id: credentialAccount.id },
        data: { password: passwordHash },
      });
    } else {
      await tx.account.create({
        data: {
          userId: profile.userId,
          providerId: "credential",
          accountId: profile.userId,
          password: passwordHash,
        },
      });
    }

    await tx.user.update({
      where: { id: profile.userId },
      data: { mustChangePassword: true },
    });

    // Revoke all active sessions for the learner
    await tx.session.deleteMany({
      where: { userId: profile.userId },
    });

    await tx.lmsAuditLog.create({
      data: {
        actorUserId: actor.id,
        action: "learner.password_reset",
        targetType: "LearnerProfile",
        targetId: profile.id,
        metadata: {
          learnerUserId: profile.userId,
          sessionsRevoked: true,
        },
      },
    });
  });

  return {
    learnerProfileId: profile.id,
    learnerUserId: profile.userId,
    temporaryPassword,
  };
}

