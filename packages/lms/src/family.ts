import { prisma } from "@terralearn/db";
import { generateTempPassword, hashPassword, type LmsActor } from "@terralearn/auth";
import { createLearnerAccount } from "./learner-management";
import { CLASS_LEVELS, INTERESTS, MAX_CHILDREN_PER_PARENT } from "./signup-options";

export interface AddedChild {
  learnerProfileId: string;
  learnerCode: string;
  displayName: string;
  classLevel: string;
  temporaryPassword: string;
}

const CLASS_LEVEL_SET = new Set<string>(CLASS_LEVELS);
const INTEREST_SET = new Set<string>(INTERESTS.map((i) => i.value));

function requireParent(actor: LmsActor) {
  if (actor.role !== "PARENT") {
    throw new Error("Forbidden: only parent accounts can add children.");
  }
}

/**
 * A parent adds a child. The child gets their own learner code and starting
 * password, and an approved link to the parent (method PARENT_CREATED).
 */
export async function addChildForParent(args: {
  actor: LmsActor;
  displayName: string;
  classLevel: string;
  guardianConsent: boolean;
}): Promise<AddedChild> {
  requireParent(args.actor);
  const displayName = args.displayName.trim();
  if (!displayName) throw new Error("Child's name is required.");
  if (!CLASS_LEVEL_SET.has(args.classLevel)) throw new Error("Choose a valid class.");

  const existing = await prisma.parentLink.count({
    where: { parentUserId: args.actor.id, status: "APPROVED" },
  });
  if (existing >= MAX_CHILDREN_PER_PARENT) {
    throw new Error("You cannot exceed the number of children allowed on one account.");
  }

  const temporaryPassword = generateTempPassword(10);
  const passwordHash = await hashPassword(temporaryPassword);

  const profile = await prisma.$transaction(async (tx) => {
    const created = await createLearnerAccount(tx, {
      displayName,
      passwordHash,
      createdByUserId: args.actor.id,
      guardianConsent: args.guardianConsent,
      classLevel: args.classLevel,
    });
    await tx.parentLink.create({
      data: {
        parentUserId: args.actor.id,
        learnerProfileId: created.profile.id,
        status: "APPROVED",
        method: "PARENT_CREATED",
        decidedByUserId: args.actor.id,
        decidedAt: new Date(),
      },
    });
    await tx.lmsAuditLog.create({
      data: {
        actorUserId: args.actor.id,
        action: "learner.created_by_parent",
        targetType: "LearnerProfile",
        targetId: created.profile.id,
        metadata: { learnerCode: created.profile.learnerCode, classLevel: args.classLevel },
      },
    });
    return created.profile;
  });

  return {
    learnerProfileId: profile.id,
    learnerCode: profile.learnerCode,
    displayName: profile.displayName,
    classLevel: args.classLevel,
    temporaryPassword,
  };
}

/** Sets the subjects a parent picked on every child linked to them. */
export async function setChildrenInterests(args: {
  actor: LmsActor;
  interests: readonly string[];
}): Promise<{ updated: number }> {
  requireParent(args.actor);
  const interests = Array.from(new Set(args.interests)).filter((i) => INTEREST_SET.has(i));
  const learnerIds = args.actor.approvedParentLearnerIds ?? [];
  if (learnerIds.length === 0) return { updated: 0 };

  const result = await prisma.learnerProfile.updateMany({
    where: { id: { in: [...learnerIds] } },
    data: { interests },
  });
  return { updated: result.count };
}

export interface ParentChild {
  learnerProfileId: string;
  learnerCode: string;
  displayName: string;
  classLevel: string | null;
  interests: string[];
}

/** The children linked to a parent, oldest link first. */
export async function listParentChildren(actor: LmsActor): Promise<ParentChild[]> {
  if (actor.role !== "PARENT") return [];
  const links = await prisma.parentLink.findMany({
    where: { parentUserId: actor.id, status: "APPROVED" },
    orderBy: { createdAt: "asc" },
    select: {
      learnerProfile: {
        select: { id: true, learnerCode: true, displayName: true, classLevel: true, interests: true },
      },
    },
  });
  return links.map(({ learnerProfile: p }) => ({
    learnerProfileId: p.id,
    learnerCode: p.learnerCode,
    displayName: p.displayName,
    classLevel: p.classLevel,
    interests: p.interests,
  }));
}
