import { describe, expect, it } from "vitest";
import { can, type LmsActor } from "../permissions";

const unassigned: LmsActor = { id: "u0", role: "UNASSIGNED" };
const learner: LmsActor = { id: "u-learner", role: "LEARNER" };
const parent: LmsActor = {
  id: "u-parent",
  role: "PARENT",
  approvedParentLearnerIds: ["lp-approved"],
};
const schoolTeacher: LmsActor = {
  id: "u-teacher",
  role: "TEACHER",
  schoolMembership: { schoolId: "school-1", role: "TEACHER" },
  ownedClassIds: ["class-1"],
  activeClassLearnerIds: ["lp-1"],
};
const independentTeacher: LmsActor = {
  id: "u-indie-teacher",
  role: "TEACHER",
  schoolMembership: null,
  ownedClassIds: ["class-indie"],
  activeClassLearnerIds: ["lp-indie"],
};
const schoolAdmin: LmsActor = {
  id: "u-admin",
  role: "SCHOOL_ADMIN",
  schoolMembership: { schoolId: "school-1", role: "SCHOOL_ADMIN" },
  activeSchoolLearnerIds: ["lp-1", "lp-2"],
};
const platformAdmin: LmsActor = { id: "u-platform", role: "PLATFORM_ADMIN" };

describe("can() central LMS permissions", () => {
  it("denies null/undefined actors and UNASSIGNED users everywhere", () => {
    expect(can(null, "read", { type: "school", schoolId: "school-1" })).toBe(false);
    expect(can(unassigned, "read", { type: "school", schoolId: "school-1" })).toBe(false);
    expect(can(unassigned, "create", { type: "class", schoolId: null })).toBe(false);
  });

  it("blocks EVERY LMS role from accessing CMS/Payload resources", () => {
    for (const actor of [unassigned, learner, parent, schoolTeacher, independentTeacher, schoolAdmin, platformAdmin]) {
      expect(can(actor, "read", { type: "cms" })).toBe(false);
      expect(can(actor, "create", { type: "cms" })).toBe(false);
      expect(can(actor, "update", { type: "cms" })).toBe(false);
    }
  });

  it("restricts SCHOOL_ADMIN to their own school's members, classes, learners, and audit logs", () => {
    expect(can(schoolAdmin, "manage_members", { type: "school_membership", schoolId: "school-1" })).toBe(true);
    expect(can(schoolAdmin, "manage_members", { type: "school_membership", schoolId: "school-2" })).toBe(false);

    expect(can(schoolAdmin, "create", { type: "class", schoolId: "school-1" })).toBe(true);
    expect(can(schoolAdmin, "create", { type: "class", schoolId: "school-2" })).toBe(false);

    expect(can(schoolAdmin, "reset_password", { type: "learner", learnerProfileId: "lp-1", schoolId: "school-1" })).toBe(true);
    expect(can(schoolAdmin, "reset_password", { type: "learner", learnerProfileId: "lp-other", schoolId: "school-2" })).toBe(false);

    expect(can(schoolAdmin, "decide_parent_link", { type: "parent_link", learnerProfileId: "lp-1", schoolId: "school-1" })).toBe(true);
    expect(can(schoolAdmin, "decide_parent_link", { type: "parent_link", learnerProfileId: "lp-other", schoolId: "school-2" })).toBe(false);

    expect(can(schoolAdmin, "view_audit_log", { type: "audit_log", schoolId: "school-1" })).toBe(true);
    expect(can(schoolAdmin, "view_audit_log", { type: "audit_log", schoolId: "school-2" })).toBe(false);
  });

  it("restricts TEACHER to their own classes and learners actively in them", () => {
    expect(can(schoolTeacher, "update", { type: "class", classId: "class-1", ownerTeacherId: "u-teacher" })).toBe(true);
    expect(can(schoolTeacher, "update", { type: "class", classId: "class-2", ownerTeacherId: "other-teacher" })).toBe(false);

    expect(can(schoolTeacher, "reset_password", { type: "learner", learnerProfileId: "lp-1", classIds: ["class-1"] })).toBe(true);
    expect(can(schoolTeacher, "reset_password", { type: "learner", learnerProfileId: "lp-2", classIds: ["class-2"] })).toBe(false);

    expect(can(schoolTeacher, "decide_parent_link", { type: "parent_link", learnerProfileId: "lp-1", classIds: ["class-1"] })).toBe(true);
    expect(can(schoolTeacher, "create_invite_code", { type: "invite_code", learnerProfileId: "lp-1", classIds: ["class-1"] })).toBe(true);
    expect(can(schoolTeacher, "manage_members", { type: "school_membership", schoolId: "school-1" })).toBe(false);
  });

  it("allows independent teachers (no school) to create classes and learners without a school", () => {
    expect(can(independentTeacher, "create", { type: "class", schoolId: null })).toBe(true);
    expect(can(independentTeacher, "create", { type: "class", schoolId: "school-1" })).toBe(false);
    expect(can(independentTeacher, "create", { type: "learner", schoolId: null })).toBe(true);
    expect(can(independentTeacher, "reset_password", { type: "learner", learnerProfileId: "lp-indie" })).toBe(true);
  });

  it("grants PARENT read-only access strictly to APPROVED linked learners", () => {
    expect(can(parent, "read", { type: "learner", learnerProfileId: "lp-approved" })).toBe(true);
    expect(can(parent, "read", { type: "learner", learnerProfileId: "lp-pending" })).toBe(false);
    expect(can(parent, "update", { type: "learner", learnerProfileId: "lp-approved" })).toBe(false);
    expect(can(parent, "reset_password", { type: "learner", learnerProfileId: "lp-approved" })).toBe(false);
  });

  it("allows LEARNER to read only their own profile", () => {
    expect(can(learner, "read", { type: "learner", userId: "u-learner" })).toBe(true);
    expect(can(learner, "read", { type: "learner", userId: "other-user" })).toBe(false);
    expect(can(learner, "update", { type: "learner", userId: "u-learner" })).toBe(false);
  });
});

