import { prisma } from "@terralearn/db";
import type { LmsActor } from "@terralearn/auth";

/**
 * Loads an LmsActor with its current school membership, owned classes,
 * active learners, and approved parent links from Postgres.
 */
export async function loadLmsActor(userId: string): Promise<LmsActor | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
      schoolMembership: {
        select: { schoolId: true, role: true },
      },
      ownedClasses: {
        where: { archivedAt: null },
        select: {
          id: true,
          learners: {
            where: { leftAt: null },
            select: { learnerProfileId: true },
          },
        },
      },
      parentLinks: {
        where: { status: "APPROVED" },
        select: { learnerProfileId: true },
      },
    },
  });

  if (!user) return null;

  const ownedClassIds = user.ownedClasses.map((c) => c.id);
  const activeClassLearnerIds = Array.from(
    new Set(user.ownedClasses.flatMap((c) => c.learners.map((l) => l.learnerProfileId))),
  );

  let activeSchoolLearnerIds: string[] | undefined;
  if (user.role === "SCHOOL_ADMIN" && user.schoolMembership?.role === "SCHOOL_ADMIN") {
    const enrollments = await prisma.learnerSchoolEnrollment.findMany({
      where: { schoolId: user.schoolMembership.schoolId, leftAt: null },
      select: { learnerProfileId: true },
    });
    activeSchoolLearnerIds = enrollments.map((e) => e.learnerProfileId);
  }

  return {
    id: user.id,
    role: user.role,
    schoolMembership: user.schoolMembership,
    ownedClassIds,
    activeClassLearnerIds,
    activeSchoolLearnerIds,
    approvedParentLearnerIds: user.parentLinks.map((p) => p.learnerProfileId),
  };
}

