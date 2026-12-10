import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LmsActor } from "@terralearn/auth";
import { hashInviteCode } from "@terralearn/auth";

const { mockPrisma } = vi.hoisted(() => {
  const rateLimit = {
    findUnique: vi.fn(),
    upsert: vi.fn(),
  };
  const schoolTeacherInvite = {
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  };
  const schoolMembership = {
    findUnique: vi.fn(),
    create: vi.fn(),
    delete: vi.fn(),
  };
  const classModel = {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    count: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
  };
  const learnerProfile = {
    findUnique: vi.fn(),
    create: vi.fn(),
  };
  const classLearner = {
    findFirst: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
  };
  const learnerSchoolEnrollment = {
    findFirst: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    createMany: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
  };
  const user = {
    create: vi.fn(),
  };
  const lmsAuditLog = {
    create: vi.fn(),
  };
  const tx = {
    rateLimit,
    schoolTeacherInvite,
    schoolMembership,
    class: classModel,
    learnerProfile,
    classLearner,
    learnerSchoolEnrollment,
    user,
    lmsAuditLog,
  };
  return {
    mockPrisma: {
      ...tx,
      $transaction: vi.fn(async (fn: (client: typeof tx) => unknown) => fn(tx)),
    },
  };
});

vi.mock("@terralearn/db", () => ({
  prisma: mockPrisma,
}));

import {
  redeemSchoolTeacherInvite,
  removeTeacherFromSchool,
} from "../school-membership";
import {
  archiveClass,
  reassignClassOwner,
  renameClass,
} from "../classes";
import {
  endLearnerSchoolEnrollment,
  moveLearnerBetweenClasses,
  removeLearnerFromClass,
} from "../learner-management";

const school1Admin: LmsActor = {
  id: "admin-school-1",
  role: "SCHOOL_ADMIN",
  schoolMembership: { schoolId: "school-1", role: "SCHOOL_ADMIN" },
  ownedClassIds: [],
};

const independentTeacher: LmsActor = {
  id: "teacher-ind",
  role: "TEACHER",
  schoolMembership: null,
  ownedClassIds: ["class-ind-1"],
};

const school1TeacherA: LmsActor = {
  id: "teacher-s1-a",
  role: "TEACHER",
  schoolMembership: { schoolId: "school-1", role: "TEACHER" },
  ownedClassIds: ["class-s1-a"],
};

describe("school membership, class management, and learner lifecycle", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.rateLimit.findUnique.mockResolvedValue(null);
    mockPrisma.rateLimit.upsert.mockResolvedValue({ count: 1 });
  });

  it("redeemSchoolTeacherInvite moves independent classes to the school and enrolls active learners", async () => {
    const rawCode = "TEACH-INVITE-1";
    mockPrisma.schoolTeacherInvite.findUnique.mockResolvedValue({
      id: "inv-1",
      schoolId: "school-1",
      codeHash: hashInviteCode(rawCode),
      expiresAt: new Date(Date.now() + 60_000),
      usedAt: null,
      revokedAt: null,
    });
    mockPrisma.schoolMembership.findUnique.mockResolvedValue(null);
    mockPrisma.schoolMembership.create.mockResolvedValue({
      id: "mem-1",
      userId: independentTeacher.id,
      schoolId: "school-1",
      role: "TEACHER",
    });
    mockPrisma.class.findMany.mockResolvedValue([
      {
        id: "class-ind-1",
        learners: [{ learnerProfileId: "lp-1" }, { learnerProfileId: "lp-2" }],
      },
    ]);
    mockPrisma.learnerSchoolEnrollment.findMany.mockResolvedValue([
      { learnerProfileId: "lp-1" }, // already enrolled
    ]);

    const result = await redeemSchoolTeacherInvite({
      actor: independentTeacher,
      code: rawCode,
    });

    expect(result.schoolId).toBe("school-1");
    expect(result.role).toBe("TEACHER");

    expect(mockPrisma.class.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { schoolId: "school-1" },
      }),
    );
    expect(mockPrisma.learnerSchoolEnrollment.createMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: [expect.objectContaining({ learnerProfileId: "lp-2", schoolId: "school-1" })],
      }),
    );
  });

  it("refuses to remove a teacher who still owns active classes in the school", async () => {
    mockPrisma.schoolMembership.findUnique.mockResolvedValue({
      id: "mem-t1",
      userId: school1TeacherA.id,
      schoolId: "school-1",
      role: "TEACHER",
    });
    mockPrisma.class.count.mockResolvedValue(1);

    await expect(
      removeTeacherFromSchool({
        actor: school1Admin,
        schoolId: "school-1",
        teacherUserId: school1TeacherA.id,
      }),
    ).rejects.toThrow(/reassign/i);
    expect(mockPrisma.schoolMembership.delete).not.toHaveBeenCalled();
  });

  it("allows reassigning a class owner within the same school and then removing the teacher", async () => {
    mockPrisma.class.findUnique.mockResolvedValue({
      id: "class-s1-a",
      schoolId: "school-1",
      ownerTeacherId: school1TeacherA.id,
    });
    mockPrisma.schoolMembership.findUnique
      .mockResolvedValueOnce({
        id: "mem-t2",
        userId: "teacher-s1-b",
        schoolId: "school-1",
        role: "TEACHER",
      })
      .mockResolvedValueOnce({
        id: "mem-t1",
        userId: school1TeacherA.id,
        schoolId: "school-1",
        role: "TEACHER",
      });
    mockPrisma.class.update.mockResolvedValue({
      id: "class-s1-a",
      schoolId: "school-1",
      ownerTeacherId: "teacher-s1-b",
    });

    await reassignClassOwner({
      actor: school1Admin,
      classId: "class-s1-a",
      newOwnerTeacherId: "teacher-s1-b",
    });

    mockPrisma.class.count.mockResolvedValue(0);
    await removeTeacherFromSchool({
      actor: school1Admin,
      schoolId: "school-1",
      teacherUserId: school1TeacherA.id,
    });

    expect(mockPrisma.schoolMembership.delete).toHaveBeenCalledWith({
      where: { id: "mem-t1" },
    });
  });

  it("enforces permission boundaries: teacher cannot touch another teacher's class, admin cannot touch another school", async () => {
    mockPrisma.class.findUnique.mockResolvedValue({
      id: "class-other",
      schoolId: "school-2",
      ownerTeacherId: "teacher-other",
    });

    await expect(
      renameClass({ actor: school1TeacherA, classId: "class-other", name: "Hacked" }),
    ).rejects.toThrow(/forbidden/i);

    await expect(
      archiveClass({ actor: school1Admin, classId: "class-other" }),
    ).rejects.toThrow(/forbidden/i);
  });

  it("moves learner between classes and preserves account when removing from class or ending school enrollment", async () => {
    mockPrisma.class.findUnique
      .mockResolvedValueOnce({
        id: "class-s1-a",
        schoolId: "school-1",
        ownerTeacherId: school1TeacherA.id,
        archivedAt: null,
      })
      .mockResolvedValueOnce({
        id: "class-s1-b",
        schoolId: "school-1",
        ownerTeacherId: school1TeacherA.id,
        archivedAt: null,
      });

    mockPrisma.learnerProfile.findUnique.mockResolvedValue({
      id: "lp-1",
      learnerCode: "TL-234567",
      displayName: "Ada Okafor",
    });
    mockPrisma.classLearner.updateMany.mockResolvedValue({ count: 1 });
    mockPrisma.classLearner.findFirst.mockResolvedValueOnce(null);
    mockPrisma.learnerSchoolEnrollment.findFirst.mockResolvedValueOnce(null);

    await moveLearnerBetweenClasses({
      actor: school1Admin,
      learnerProfileId: "lp-1",
      fromClassId: "class-s1-a",
      toClassId: "class-s1-b",
    });

    expect(mockPrisma.classLearner.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ classId: "class-s1-a", learnerProfileId: "lp-1", leftAt: null }),
        data: expect.objectContaining({ leftAt: expect.any(Date) }),
      }),
    );
    expect(mockPrisma.classLearner.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          classId: "class-s1-b",
          learnerProfileId: "lp-1",
        }),
      }),
    );

    mockPrisma.class.findUnique.mockResolvedValueOnce({
      id: "class-s1-b",
      schoolId: "school-1",
      ownerTeacherId: school1TeacherA.id,
    });
    mockPrisma.classLearner.updateMany.mockResolvedValueOnce({ count: 1 });

    await removeLearnerFromClass({
      actor: school1Admin,
      learnerProfileId: "lp-1",
      classId: "class-s1-b",
    });
    expect(mockPrisma.classLearner.updateMany).toHaveBeenCalledTimes(2);

    mockPrisma.learnerSchoolEnrollment.updateMany.mockResolvedValueOnce({ count: 1 });
    await endLearnerSchoolEnrollment({
      actor: school1Admin,
      learnerProfileId: "lp-1",
      schoolId: "school-1",
    });
    expect(mockPrisma.learnerSchoolEnrollment.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ learnerProfileId: "lp-1", schoolId: "school-1", leftAt: null }),
        data: expect.objectContaining({ leftAt: expect.any(Date) }),
      }),
    );
  });
});
