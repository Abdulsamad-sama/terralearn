import type { LmsRole, SchoolMembershipRole } from "@terralearn/db";

export interface LmsActor {
  id: string;
  role: LmsRole;
  schoolMembership?: {
    schoolId: string;
    role: SchoolMembershipRole;
  } | null;
  ownedClassIds?: readonly string[];
  activeClassLearnerIds?: readonly string[];
  activeSchoolLearnerIds?: readonly string[];
  approvedParentLearnerIds?: readonly string[];
}

export type LmsAction =
  | "read"
  | "create"
  | "update"
  | "delete"
  | "manage_members"
  | "reset_password"
  | "decide_parent_link"
  | "create_invite_code"
  | "view_audit_log";

export type LmsResource =
  | { type: "school"; schoolId: string }
  | { type: "school_membership"; schoolId: string }
  | { type: "class"; classId?: string; ownerTeacherId?: string | null; schoolId?: string | null }
  | {
      type: "learner";
      learnerProfileId?: string;
      userId?: string;
      schoolId?: string | null;
      classIds?: readonly string[];
    }
  | { type: "parent_link"; learnerProfileId: string; schoolId?: string | null; classIds?: readonly string[] }
  | { type: "invite_code"; learnerProfileId: string; schoolId?: string | null; classIds?: readonly string[] }
  | { type: "audit_log"; schoolId?: string | null }
  | { type: "cms" };

function isSchoolAdminFor(actor: LmsActor, schoolId: string | null | undefined): boolean {
  return (
    actor.role === "SCHOOL_ADMIN" &&
    Boolean(schoolId) &&
    actor.schoolMembership?.role === "SCHOOL_ADMIN" &&
    actor.schoolMembership.schoolId === schoolId
  );
}

function isTeacherForClass(
  actor: LmsActor,
  classId?: string,
  ownerTeacherId?: string | null,
): boolean {
  if (actor.role !== "TEACHER") return false;
  if (ownerTeacherId && ownerTeacherId === actor.id) return true;
  if (classId && actor.ownedClassIds?.includes(classId)) return true;
  return false;
}

function managesLearner(
  actor: LmsActor,
  learnerProfileId: string | undefined,
  schoolId: string | null | undefined,
  classIds?: readonly string[],
): boolean {
  if (actor.role === "PLATFORM_ADMIN") return true;

  if (actor.role === "SCHOOL_ADMIN") {
    const actorSchoolId = actor.schoolMembership?.schoolId;
    if (!actorSchoolId || actor.schoolMembership?.role !== "SCHOOL_ADMIN") return false;
    if (schoolId && schoolId === actorSchoolId) return true;
    if (learnerProfileId && actor.activeSchoolLearnerIds?.includes(learnerProfileId)) return true;
    return false;
  }

  if (actor.role === "TEACHER") {
    if (learnerProfileId && actor.activeClassLearnerIds?.includes(learnerProfileId)) return true;
    if (classIds?.some((cid) => actor.ownedClassIds?.includes(cid))) return true;
    return false;
  }

  return false;
}

/**
 * Central pure-function authorization check for TerraLearn LMS.
 *
 * Enforces strict isolation:
 * - No LMS role can ever access CMS/Payload resources (`type: "cms"`).
 * - UNASSIGNED users have no LMS permissions.
 * - SCHOOL_ADMIN manages only their own school's members, classes, and learners.
 * - TEACHER manages only their own classes and learners actively in them;
 *   independent teachers (no schoolMembership) can create classes and learners.
 * - PARENT has read-only access to learners with an APPROVED ParentLink.
 * - LEARNER can only read their own profile.
 */
export function can(actor: LmsActor | null | undefined, action: LmsAction, resource: LmsResource): boolean {
  if (!actor || !actor.id) return false;

  // Hard boundary: no LMS role can reach CMS / Payload data
  if (resource.type === "cms") return false;

  if (actor.role === "UNASSIGNED") return false;

  if (actor.role === "PLATFORM_ADMIN") {
    return true;
  }

  switch (resource.type) {
    case "school": {
      if (action === "read" || action === "update") {
        return isSchoolAdminFor(actor, resource.schoolId);
      }
      return false;
    }

    case "school_membership": {
      if (action === "read" || action === "create" || action === "update" || action === "delete" || action === "manage_members") {
        return isSchoolAdminFor(actor, resource.schoolId);
      }
      return false;
    }

    case "class": {
      if (action === "create") {
        if (actor.role === "SCHOOL_ADMIN") {
          return isSchoolAdminFor(actor, resource.schoolId);
        }
        if (actor.role === "TEACHER") {
          // Independent teacher (no school) can create classes with schoolId == null;
          // school teacher can create classes in their own school.
          if (!actor.schoolMembership) {
            return !resource.schoolId;
          }
          return !resource.schoolId || resource.schoolId === actor.schoolMembership.schoolId;
        }
        return false;
      }

      if (action === "read" || action === "update" || action === "delete") {
        if (isSchoolAdminFor(actor, resource.schoolId)) return true;
        return isTeacherForClass(actor, resource.classId, resource.ownerTeacherId);
      }

      return false;
    }

    case "learner": {
      if (action === "create") {
        if (actor.role === "SCHOOL_ADMIN") {
          return isSchoolAdminFor(actor, resource.schoolId);
        }
        if (actor.role === "TEACHER") {
          if (!actor.schoolMembership) {
            return !resource.schoolId;
          }
          return !resource.schoolId || resource.schoolId === actor.schoolMembership.schoolId;
        }
        return false;
      }

      if (action === "read") {
        if (actor.role === "LEARNER") {
          return Boolean(resource.userId && resource.userId === actor.id);
        }
        if (actor.role === "PARENT") {
          return Boolean(
            resource.learnerProfileId &&
              actor.approvedParentLearnerIds?.includes(resource.learnerProfileId),
          );
        }
        return managesLearner(actor, resource.learnerProfileId, resource.schoolId, resource.classIds);
      }

      if (action === "update" || action === "reset_password") {
        return managesLearner(actor, resource.learnerProfileId, resource.schoolId, resource.classIds);
      }

      return false;
    }

    case "parent_link": {
      if (action === "decide_parent_link" || action === "read") {
        return managesLearner(actor, resource.learnerProfileId, resource.schoolId, resource.classIds);
      }
      return false;
    }

    case "invite_code": {
      if (action === "create_invite_code" || action === "read") {
        return managesLearner(actor, resource.learnerProfileId, resource.schoolId, resource.classIds);
      }
      return false;
    }

    case "audit_log": {
      if (action === "view_audit_log") {
        return isSchoolAdminFor(actor, resource.schoolId);
      }
      return false;
    }

    default:
      return false;
  }
}

