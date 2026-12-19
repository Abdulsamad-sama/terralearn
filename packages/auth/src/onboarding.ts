import { prisma, type LmsRole, type OrganizationType } from "@terralearn/db";
import { generateUniqueLearnerCode } from "./generators";

export type SelfServiceRole = "LEARNER" | "PARENT" | "TEACHER" | "SCHOOL_ADMIN";

const ALLOWED_ONBOARDING_ROLES = new Set<SelfServiceRole>([
  "LEARNER",
  "PARENT",
  "TEACHER",
  "SCHOOL_ADMIN",
]);

export interface OnboardUserInput {
  userId: string;
  role: SelfServiceRole;
  displayName?: string;
  schoolName?: string;
  schoolSlug?: string;
  organizationName?: string;
  organizationSlug?: string;
  organizationType?: OrganizationType;
  /** The person's job title at the school or organisation, e.g. "Head teacher". */
  jobTitle?: string;
}

function deriveSchoolSlug(name: string): string {
  const normalized = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return normalized || `school-${Date.now()}`;
}

/**
 * Sets a newly signed-up user's role exactly once (from UNASSIGNED to an allowed
 * self-service role). Never accepts PLATFORM_ADMIN or UNASSIGNED.
 *
 * When role is SCHOOL_ADMIN, atomically creates the School and SchoolMembership.
 * When role is LEARNER, atomically creates an independent LearnerProfile.
 */
export async function onboardUser(input: OnboardUserInput) {
  if (!ALLOWED_ONBOARDING_ROLES.has(input.role)) {
    throw new Error(`Role "${String(input.role)}" cannot be assigned via self-service onboarding.`);
  }

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: input.userId },
      select: { id: true, name: true, role: true },
    });

    if (!user) {
      throw new Error("User not found.");
    }
    if (user.role !== "UNASSIGNED") {
      throw new Error("Onboarding has already been completed for this account.");
    }

    if (input.role === "SCHOOL_ADMIN") {
      const organizationName = (input.organizationName ?? input.schoolName)?.trim();
      if (!organizationName) {
        throw new Error("Organization name is required for organization administrator onboarding.");
      }

      const baseSlug = deriveSchoolSlug(
        (input.organizationSlug ?? input.schoolSlug)?.trim() || organizationName,
      );
      let slug = baseSlug;
      let suffix = 2;
      while (await tx.school.findUnique({ where: { slug }, select: { id: true } })) {
        slug = `${baseSlug}-${suffix}`;
        suffix += 1;
      }

      const school = await tx.school.create({
        data: {
          name: organizationName,
          slug,
          type: input.organizationType ?? "SCHOOL",
          status: "ACTIVE",
        },
      });

      const membership = await tx.schoolMembership.create({
        data: {
          userId: user.id,
          schoolId: school.id,
          role: "SCHOOL_ADMIN",
          jobTitle: input.jobTitle?.trim() || null,
        },
      });

      const updatedUser = await tx.user.update({
        where: { id: user.id },
        data: { role: "SCHOOL_ADMIN" satisfies LmsRole },
      });

      await tx.lmsAuditLog.create({
        data: {
          actorUserId: user.id,
          action: "user.onboard.school_admin",
          targetType: "School",
          targetId: school.id,
          metadata: { role: "SCHOOL_ADMIN", membershipId: membership.id },
        },
      });

      return { user: updatedUser, school, membership };
    }

    if (input.role === "LEARNER") {
      const learnerCode = await generateUniqueLearnerCode(async (code) => {
        const hit = await tx.learnerProfile.findUnique({
          where: { learnerCode: code },
          select: { id: true },
        });
        return Boolean(hit);
      });

      const profile = await tx.learnerProfile.create({
        data: {
          userId: user.id,
          learnerCode,
          displayName: input.displayName?.trim() || user.name,
          createdByUserId: user.id,
        },
      });

      const updatedUser = await tx.user.update({
        where: { id: user.id },
        data: { role: "LEARNER" satisfies LmsRole },
      });

      await tx.lmsAuditLog.create({
        data: {
          actorUserId: user.id,
          action: "user.onboard.learner",
          targetType: "LearnerProfile",
          targetId: profile.id,
          metadata: { role: "LEARNER", learnerCode },
        },
      });

      return { user: updatedUser, learnerProfile: profile };
    }

    const updatedUser = await tx.user.update({
      where: { id: user.id },
      data: { role: input.role satisfies LmsRole },
    });

    await tx.lmsAuditLog.create({
      data: {
        actorUserId: user.id,
        action: `user.onboard.${input.role.toLowerCase()}`,
        targetType: "User",
        targetId: user.id,
        metadata: { role: input.role },
      },
    });

    return { user: updatedUser };
  });
}

