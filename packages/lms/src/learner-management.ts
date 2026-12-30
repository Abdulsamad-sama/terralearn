import { prisma } from "@terralearn/db";
import {
  can,
  generateTempPassword,
  generateUniqueLearnerCode,
  hashPassword,
  learnerPlaceholderEmail,
  type LmsActor,
} from "@terralearn/auth";
import { GUARDIAN_CONSENT_VERSION } from "./signup-options";

export function assertGuardianConsent(confirmed: boolean) {
  if (confirmed !== true) {
    throw new Error("Confirm that a parent or guardian has agreed before adding a learner.");
  }
}

export interface ResetLearnerPasswordResult {
  learnerProfileId: string;
  learnerUserId: string;
  temporaryPassword: string;
}

export interface AddLearnerResult {
  learnerProfileId: string;
  userId: string;
  learnerCode: string;
  displayName: string;
  temporaryPassword: string;
  classId: string | null;
  schoolId: string | null;
}

/**
 * Validates an optional school-set password for minimum strength:
 * at least 8 characters, containing at least one letter and one digit.
 */
export function validateSchoolSetPassword(
  password: string,
): { valid: true } | { valid: false; reason: string } {
  if (password.length < 8) {
    return { valid: false, reason: "Password must be at least 8 characters long." };
  }
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
    return { valid: false, reason: "Password must contain at least one letter and one number." };
  }
  return { valid: true };
}

type LmsTransaction = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

/**
 * Creates the user, password and learner profile rows for one learner inside an
 * open transaction. The learner signs in with their TL-XXXXXX code as username.
 */
export async function createLearnerAccount(
  tx: LmsTransaction,
  args: {
    displayName: string;
    passwordHash: string;
    createdByUserId: string;
    guardianConsent: boolean;
    classLevel?: string | null;
    interests?: readonly string[];
    importKey?: string | null;
    importRowIndex?: number | null;
  },
) {
  assertGuardianConsent(args.guardianConsent);
  const learnerCode = await generateUniqueLearnerCode(async (code) => {
    const hit = await tx.learnerProfile.findUnique({
      where: { learnerCode: code },
      select: { id: true },
    });
    return Boolean(hit);
  });

  const user = await tx.user.create({
    data: {
      name: args.displayName,
      email: learnerPlaceholderEmail(learnerCode),
      emailVerified: false,
      username: learnerCode.toLowerCase(),
      displayUsername: learnerCode,
      role: "LEARNER",
      mustChangePassword: true,
    },
  });

  await tx.account.create({
    data: {
      userId: user.id,
      providerId: "credential",
      accountId: user.id,
      password: args.passwordHash,
    },
  });

  const profile = await tx.learnerProfile.create({
    data: {
      userId: user.id,
      learnerCode,
      displayName: args.displayName,
      createdByUserId: args.createdByUserId,
      guardianConsentAt: new Date(),
      guardianConsentByUserId: args.createdByUserId,
      guardianConsentVersion: GUARDIAN_CONSENT_VERSION,
      classLevel: args.classLevel ?? null,
      interests: args.interests ? [...args.interests] : [],
      ...(args.importKey ? { importKey: args.importKey, importRowIndex: args.importRowIndex ?? null } : {}),
    },
  });

  return { user, profile };
}

/**
 * Adds a learner (optionally into a class) with a generated TL-XXXXXX code,
 * placeholder email (<code.toLowerCase()>@learners.invalid), mustChangePassword = true,
 * and optional LearnerSchoolEnrollment when the class/actor has a school.
 */
export async function addLearner(args: {
  actor: LmsActor;
  classId?: string | null;
  displayName: string;
  guardianConsent: boolean;
  schoolSetPassword?: string | null;
  importKey?: string | null;
  importRowIndex?: number | null;
  classLevel?: string | null;
}): Promise<AddLearnerResult> {
  assertGuardianConsent(args.guardianConsent);
  const displayName = args.displayName.trim();
  if (!displayName) {
    throw new Error("Learner display name is required.");
  }

  let schoolId: string | null = args.actor.schoolMembership?.schoolId ?? null;
  let resolvedClassId: string | null = null;

  if (args.classId) {
    const cls = await prisma.class.findUnique({ where: { id: args.classId } });
    if (!cls) {
      throw new Error("Class not found.");
    }
    const allowed = can(args.actor, "update", {
      type: "class",
      classId: cls.id,
      ownerTeacherId: cls.ownerTeacherId,
      schoolId: cls.schoolId,
    });
    if (!allowed) {
      throw new Error("Forbidden: you do not have permission to add learners to this class.");
    }
    schoolId = cls.schoolId;
    resolvedClassId = cls.id;
  } else {
    const allowed = can(args.actor, "create", {
      type: "learner",
      schoolId,
    });
    if (!allowed) {
      throw new Error("Forbidden: you do not have permission to create learners.");
    }
  }

  let rawPassword: string;
  if (args.schoolSetPassword && args.schoolSetPassword.trim().length > 0) {
    const candidate = args.schoolSetPassword.trim();
    const check = validateSchoolSetPassword(candidate);
    if (!check.valid) {
      throw new Error(check.reason);
    }
    rawPassword = candidate;
  } else {
    rawPassword = generateTempPassword(12);
  }

  const passwordHash = await hashPassword(rawPassword);

  const created = await prisma.$transaction(async (tx) => {
    const { user, profile } = await createLearnerAccount(tx, {
      displayName,
      passwordHash,
      createdByUserId: args.actor.id,
      guardianConsent: args.guardianConsent,
      classLevel: args.classLevel ?? null,
      importKey: args.importKey ?? null,
      importRowIndex: args.importRowIndex ?? null,
    });

    if (resolvedClassId) {
      await tx.classLearner.create({
        data: {
          classId: resolvedClassId,
          learnerProfileId: profile.id,
        },
      });
    }

    if (schoolId) {
      await tx.learnerSchoolEnrollment.create({
        data: {
          learnerProfileId: profile.id,
          schoolId,
        },
      });
    }

    await tx.lmsAuditLog.create({
      data: {
        actorUserId: args.actor.id,
        action: "learner.created",
        targetType: "LearnerProfile",
        targetId: profile.id,
        metadata: {
          learnerCode: profile.learnerCode,
          classId: resolvedClassId,
          schoolId,
        },
      },
    });

    return { profile, user };
  });

  return {
    learnerProfileId: created.profile.id,
    userId: created.user.id,
    learnerCode: created.profile.learnerCode,
    displayName: created.profile.displayName,
    temporaryPassword: rawPassword,
    classId: resolvedClassId,
    schoolId,
  };
}

/**
 * Moves a learner from one class to another (sets leftAt on source ClassLearner,
 * creates active ClassLearner on destination, and ensures school enrollment if needed).
 */
export async function moveLearnerBetweenClasses(args: {
  actor: LmsActor;
  learnerProfileId: string;
  fromClassId: string;
  toClassId: string;
}) {
  if (args.fromClassId === args.toClassId) {
    throw new Error("Source and destination classes must be different.");
  }

  const [fromClass, toClass, profile] = await Promise.all([
    prisma.class.findUnique({ where: { id: args.fromClassId } }),
    prisma.class.findUnique({ where: { id: args.toClassId } }),
    prisma.learnerProfile.findUnique({ where: { id: args.learnerProfileId } }),
  ]);

  if (!fromClass) throw new Error("Source class not found.");
  if (!toClass) throw new Error("Destination class not found.");
  if (!profile) throw new Error("Learner not found.");

  const canFrom = can(args.actor, "update", {
    type: "class",
    classId: fromClass.id,
    ownerTeacherId: fromClass.ownerTeacherId,
    schoolId: fromClass.schoolId,
  });
  const canTo = can(args.actor, "update", {
    type: "class",
    classId: toClass.id,
    ownerTeacherId: toClass.ownerTeacherId,
    schoolId: toClass.schoolId,
  });

  if (!canFrom || !canTo) {
    throw new Error("Forbidden: you do not have permission to move this learner between these classes.");
  }

  const now = new Date();
  return prisma.$transaction(async (tx) => {
    await tx.classLearner.updateMany({
      where: {
        classId: fromClass.id,
        learnerProfileId: profile.id,
        leftAt: null,
      },
      data: { leftAt: now },
    });

    const alreadyInTarget = await tx.classLearner.findFirst({
      where: {
        classId: toClass.id,
        learnerProfileId: profile.id,
        leftAt: null,
      },
    });
    if (!alreadyInTarget) {
      await tx.classLearner.create({
        data: {
          classId: toClass.id,
          learnerProfileId: profile.id,
          joinedAt: now,
        },
      });
    }

    if (toClass.schoolId) {
      const activeEnrollment = await tx.learnerSchoolEnrollment.findFirst({
        where: {
          learnerProfileId: profile.id,
          schoolId: toClass.schoolId,
          leftAt: null,
        },
      });
      if (!activeEnrollment) {
        await tx.learnerSchoolEnrollment.create({
          data: {
            learnerProfileId: profile.id,
            schoolId: toClass.schoolId,
            joinedAt: now,
          },
        });
      }
    }

    await tx.lmsAuditLog.create({
      data: {
        actorUserId: args.actor.id,
        action: "learner.moved_class",
        targetType: "LearnerProfile",
        targetId: profile.id,
        metadata: {
          fromClassId: fromClass.id,
          toClassId: toClass.id,
        },
      },
    });

    return { moved: true as const, learnerProfileId: profile.id, toClassId: toClass.id };
  });
}

/**
 * Removes a learner from a class by setting leftAt on active ClassLearner rows.
 * Never deletes the learner account or learning history.
 */
export async function removeLearnerFromClass(args: {
  actor: LmsActor;
  learnerProfileId: string;
  classId: string;
}) {
  const cls = await prisma.class.findUnique({ where: { id: args.classId } });
  if (!cls) throw new Error("Class not found.");

  const allowed = can(args.actor, "update", {
    type: "class",
    classId: cls.id,
    ownerTeacherId: cls.ownerTeacherId,
    schoolId: cls.schoolId,
  });
  if (!allowed) {
    throw new Error("Forbidden: you do not have permission to remove learners from this class.");
  }

  const now = new Date();
  return prisma.$transaction(async (tx) => {
    const result = await tx.classLearner.updateMany({
      where: {
        classId: cls.id,
        learnerProfileId: args.learnerProfileId,
        leftAt: null,
      },
      data: { leftAt: now },
    });

    await tx.lmsAuditLog.create({
      data: {
        actorUserId: args.actor.id,
        action: "learner.removed_from_class",
        targetType: "LearnerProfile",
        targetId: args.learnerProfileId,
        metadata: { classId: cls.id, updatedCount: result.count },
      },
    });

    return { removed: true as const, classId: cls.id, learnerProfileId: args.learnerProfileId };
  });
}

/**
 * Ends a learner's active school enrollment by setting leftAt.
 * Never deletes the learner account or learning history.
 */
export async function endLearnerSchoolEnrollment(args: {
  actor: LmsActor;
  learnerProfileId: string;
  schoolId: string;
}) {
  const allowed = can(args.actor, "update", {
    type: "learner",
    learnerProfileId: args.learnerProfileId,
    schoolId: args.schoolId,
  });
  if (!allowed) {
    throw new Error("Forbidden: you do not have permission to end this learner's school enrollment.");
  }

  const now = new Date();
  return prisma.$transaction(async (tx) => {
    const result = await tx.learnerSchoolEnrollment.updateMany({
      where: {
        learnerProfileId: args.learnerProfileId,
        schoolId: args.schoolId,
        leftAt: null,
      },
      data: { leftAt: now },
    });

    await tx.lmsAuditLog.create({
      data: {
        actorUserId: args.actor.id,
        action: "learner.school_enrollment_ended",
        targetType: "LearnerProfile",
        targetId: args.learnerProfileId,
        metadata: { schoolId: args.schoolId, updatedCount: result.count },
      },
    });

    return { ended: true as const, schoolId: args.schoolId, learnerProfileId: args.learnerProfileId };
  });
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
