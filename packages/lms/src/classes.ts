import { prisma } from "@terralearn/db";
import { can, type LmsActor } from "@terralearn/auth";

export async function createClass(args: {
  actor: LmsActor;
  name: string;
  schoolId?: string | null;
}) {
  const trimmedName = args.name.trim();
  if (!trimmedName) {
    throw new Error("Class name is required.");
  }

  const targetSchoolId =
    args.schoolId !== undefined
      ? args.schoolId
      : args.actor.schoolMembership?.schoolId ?? null;

  const allowed = can(args.actor, "create", {
    type: "class",
    schoolId: targetSchoolId,
  });
  if (!allowed) {
    throw new Error("Forbidden: you do not have permission to create this class.");
  }

  return prisma.$transaction(async (tx) => {
    const created = await tx.class.create({
      data: {
        name: trimmedName,
        ownerTeacherId: args.actor.id,
        schoolId: targetSchoolId,
      },
    });

    await tx.lmsAuditLog.create({
      data: {
        actorUserId: args.actor.id,
        action: "class.created",
        targetType: "Class",
        targetId: created.id,
        metadata: { name: trimmedName, schoolId: targetSchoolId },
      },
    });

    return created;
  });
}

export async function renameClass(args: {
  actor: LmsActor;
  classId: string;
  name: string;
}) {
  const trimmedName = args.name.trim();
  if (!trimmedName) {
    throw new Error("Class name is required.");
  }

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
    throw new Error("Forbidden: you do not have permission to rename this class.");
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.class.update({
      where: { id: cls.id },
      data: { name: trimmedName },
    });

    await tx.lmsAuditLog.create({
      data: {
        actorUserId: args.actor.id,
        action: "class.renamed",
        targetType: "Class",
        targetId: updated.id,
        metadata: { previousName: cls.name, nextName: trimmedName },
      },
    });

    return updated;
  });
}

export async function archiveClass(args: {
  actor: LmsActor;
  classId: string;
}) {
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
    throw new Error("Forbidden: you do not have permission to archive this class.");
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.class.update({
      where: { id: cls.id },
      data: { archivedAt: cls.archivedAt ?? new Date() },
    });

    await tx.lmsAuditLog.create({
      data: {
        actorUserId: args.actor.id,
        action: "class.archived",
        targetType: "Class",
        targetId: updated.id,
        metadata: { schoolId: cls.schoolId },
      },
    });

    return updated;
  });
}

export async function listClasses(args: {
  actor: LmsActor;
  includeArchived?: boolean;
}) {
  const archivedFilter = args.includeArchived ? {} : { archivedAt: null };

  if (args.actor.role === "PLATFORM_ADMIN") {
    return prisma.class.findMany({
      where: archivedFilter,
      orderBy: { createdAt: "desc" },
    });
  }

  if (args.actor.role === "SCHOOL_ADMIN" && args.actor.schoolMembership?.schoolId) {
    return prisma.class.findMany({
      where: {
        schoolId: args.actor.schoolMembership.schoolId,
        ...archivedFilter,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  if (args.actor.role === "TEACHER") {
    return prisma.class.findMany({
      where: {
        ownerTeacherId: args.actor.id,
        ...archivedFilter,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  return [];
}

/**
 * Reassigns class ownership to another teacher within the same school.
 * Restricted to SCHOOL_ADMIN (of that school) or PLATFORM_ADMIN.
 */
export async function reassignClassOwner(args: {
  actor: LmsActor;
  classId: string;
  newOwnerTeacherId: string;
}) {
  if (args.actor.role !== "SCHOOL_ADMIN" && args.actor.role !== "PLATFORM_ADMIN") {
    throw new Error("Forbidden: only a school administrator can reassign class ownership.");
  }

  const cls = await prisma.class.findUnique({ where: { id: args.classId } });
  if (!cls) {
    throw new Error("Class not found.");
  }
  if (!cls.schoolId) {
    throw new Error("Independent classes without a school cannot be reassigned.");
  }

  const allowed = can(args.actor, "update", {
    type: "class",
    classId: cls.id,
    ownerTeacherId: cls.ownerTeacherId,
    schoolId: cls.schoolId,
  });
  if (!allowed) {
    throw new Error("Forbidden: you do not have permission to reassign this class.");
  }

  const targetMembership = await prisma.schoolMembership.findUnique({
    where: { userId: args.newOwnerTeacherId },
  });
  if (!targetMembership || targetMembership.schoolId !== cls.schoolId) {
    throw new Error("Target teacher must belong to the same school as the class.");
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.class.update({
      where: { id: cls.id },
      data: { ownerTeacherId: args.newOwnerTeacherId },
    });

    await tx.lmsAuditLog.create({
      data: {
        actorUserId: args.actor.id,
        action: "class.owner_reassigned",
        targetType: "Class",
        targetId: updated.id,
        metadata: {
          schoolId: cls.schoolId,
          previousOwnerTeacherId: cls.ownerTeacherId,
          newOwnerTeacherId: args.newOwnerTeacherId,
        },
      },
    });

    return updated;
  });
}

