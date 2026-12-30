import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LmsActor } from "@terralearn/auth";

const { mockPrisma } = vi.hoisted(() => {
  const user = {
    create: vi.fn(),
  };
  const account = {
    create: vi.fn(),
  };
  const learnerProfile = {
    findUnique: vi.fn(),
    create: vi.fn(),
  };
  const classModel = {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
  };
  const classLearner = {
    create: vi.fn(),
  };
  const learnerSchoolEnrollment = {
    findFirst: vi.fn(),
    create: vi.fn(),
  };
  const lmsAuditLog = {
    create: vi.fn(),
  };
  const tx = {
    user,
    account,
    learnerProfile,
    class: classModel,
    classLearner,
    learnerSchoolEnrollment,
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
  buildPrintableCredentialsPayload,
  commitImportChunk,
  MAX_CHUNK_SIZE,
  MAX_IMPORT_ROWS,
  parseCsvMatrix,
  parseImportCsv,
  validateImport,
} from "../bulk-import";

const schoolAdminActor: LmsActor = {
  id: "admin-1",
  role: "SCHOOL_ADMIN",
  schoolMembership: { schoolId: "school-1", role: "SCHOOL_ADMIN" },
  ownedClassIds: [],
};

const independentTeacherActor: LmsActor = {
  id: "teacher-1",
  role: "TEACHER",
  schoolMembership: null,
  ownedClassIds: ["class-ind-1"],
};

describe("bulk import CSV parsing & validation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.class.findMany.mockResolvedValue([
      {
        id: "class-1",
        name: "Primary 4A",
        ownerTeacherId: "teacher-1",
        schoolId: "school-1",
        archivedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  });

  it("handles UTF-8 BOM, blank lines, and extra columns cleanly", () => {
    const csv =
      "\uFEFFfirst_name,last_name,class,password,extra_notes\r\n" +
      "Ada,Okafor,Primary 4A,,ignored\r\n" +
      "\r\n" +
      "  Chidi , Eze , Primary 4A , StrongPass9 , extra \r\n";

    const matrix = parseCsvMatrix(csv);
    expect(matrix).toHaveLength(3);

    const parsed = parseImportCsv(csv);
    expect(parsed.rows).toEqual([
      {
        rowIndex: 1,
        firstName: "Ada",
        lastName: "Okafor",
        className: "Primary 4A",
      },
      {
        rowIndex: 2,
        firstName: "Chidi",
        lastName: "Eze",
        className: "Primary 4A",
        password: "StrongPass9",
      },
    ]);
  });

  it("rejects more than 500 data rows", () => {
    const header = "first_name,last_name,class";
    const dataRows = Array.from({ length: MAX_IMPORT_ROWS + 1 }, (_, idx) => `First${idx},Last${idx},Primary 4A`);
    const csv = [header, ...dataRows].join("\n");

    const parsed = parseImportCsv(csv);
    expect(parsed.rows).toHaveLength(0);
    expect(parsed.headerErrors.some((e) => /maximum allowed is 500/i.test(e.message))).toBe(true);
  });

  it("validateImport is a dry run returning errors and duplicate-name warnings without DB writes", async () => {
    const csv = [
      "first_name,last_name,class,password",
      "Ada,Okafor,Primary 4A,weak",
      "Ada,Okafor,Unknown Class,",
      ",MissingFirst,Primary 4A,",
    ].join("\n");

    const result = await validateImport({ actor: schoolAdminActor, csv });

    expect(result.ok).toBe(false);
    expect(result.totalRows).toBe(3);

    // Row 1 has weak password error
    expect(result.errors.some((e) => e.rowIndex === 1 && e.field === "password")).toBe(true);
    // Row 3 has missing first_name error
    expect(result.errors.some((e) => e.rowIndex === 3 && e.field === "first_name")).toBe(true);
    // Row 2 has unknown class warning and duplicate name warning
    expect(result.warnings.some((w) => w.rowIndex === 2 && w.field === "class")).toBe(true);
    expect(result.warnings.some((w) => w.rowIndex === 2 && w.field === "name")).toBe(true);

    // Dry run must never write to DB
    expect(mockPrisma.user.create).not.toHaveBeenCalled();
    expect(mockPrisma.learnerProfile.create).not.toHaveBeenCalled();
    expect(mockPrisma.lmsAuditLog.create).not.toHaveBeenCalled();
  });

  it("rejects chunks larger than 25 rows", async () => {
    const rows = Array.from({ length: MAX_CHUNK_SIZE + 1 }, (_, i) => ({
      rowIndex: i + 1,
      firstName: `First${i}`,
      lastName: `Last${i}`,
      className: "Primary 4A",
    }));

    await expect(
      commitImportChunk({
        actor: schoolAdminActor,
        rows,
        importKey: "imp-oversize",
        guardianConsent: true,
      }),
    ).rejects.toThrow(/cannot exceed 25/i);
  });

  it("is idempotent on retried chunks using (importKey, rowIndex) and omits credentials on already_created", async () => {
    // First row already exists from a previous attempt; second row is new
    mockPrisma.learnerProfile.findUnique
      .mockResolvedValueOnce({
        id: "lp-existing",
        learnerCode: "TL-234567",
        displayName: "Ada Okafor",
      })
      .mockResolvedValueOnce(null) // idempotency check for row 2
      .mockResolvedValueOnce(null); // learnerCode collision check for row 2

    mockPrisma.class.findUnique.mockResolvedValue({
      id: "class-1",
      name: "Primary 4A",
      ownerTeacherId: "teacher-1",
      schoolId: "school-1",
      archivedAt: null,
    });
    mockPrisma.user.create.mockResolvedValue({ id: "user-new-2" });
    mockPrisma.learnerProfile.create.mockResolvedValue({
      id: "lp-new-2",
      learnerCode: "TL-345678",
      displayName: "Chidi Eze",
    });
    mockPrisma.classLearner.create.mockResolvedValue({ id: "cl-2" });
    mockPrisma.learnerSchoolEnrollment.findFirst.mockResolvedValue(null);
    mockPrisma.learnerSchoolEnrollment.create.mockResolvedValue({ id: "lse-2" });

    const res = await commitImportChunk({
      actor: schoolAdminActor,
      importKey: "import-key-1",
      guardianConsent: true,
      rows: [
        { rowIndex: 1, firstName: "Ada", lastName: "Okafor", className: "Primary 4A" },
        { rowIndex: 2, firstName: "Chidi", lastName: "Eze", className: "Primary 4A" },
      ],
    });

    expect(res.processed).toBe(2);
    expect(res.alreadyCreatedCount).toBe(1);
    expect(res.createdCount).toBe(1);

    const row1 = res.results[0]!;
    expect(row1.status).toBe("already_created");
    expect("temporaryPassword" in row1).toBe(false);

    const row2 = res.results[1]!;
    expect(row2.status).toBe("created");
    if (row2.status === "created") {
      expect(row2.temporaryPassword.length).toBeGreaterThanOrEqual(8);
    }
  });

  it("creates missing classes when createMissingClasses=true and caller is permitted", async () => {
    mockPrisma.class.findMany.mockResolvedValue([]);
    mockPrisma.learnerProfile.findUnique.mockResolvedValue(null);
    mockPrisma.class.create.mockResolvedValue({
      id: "class-created-1",
      name: "New Class",
      ownerTeacherId: "teacher-1",
      schoolId: null,
      archivedAt: null,
    });
    mockPrisma.class.findUnique.mockResolvedValue({
      id: "class-created-1",
      name: "New Class",
      ownerTeacherId: "teacher-1",
      schoolId: null,
      archivedAt: null,
    });
    mockPrisma.user.create.mockResolvedValue({ id: "user-1" });
    mockPrisma.learnerProfile.create.mockResolvedValue({
      id: "lp-1",
      learnerCode: "TL-456789",
      displayName: "Bola Ade",
    });

    const res = await commitImportChunk({
      actor: independentTeacherActor,
      importKey: "import-key-create-class",
      guardianConsent: true,
      createMissingClasses: true,
      rows: [{ rowIndex: 1, firstName: "Bola", lastName: "Ade", className: "New Class" }],
    });

    expect(mockPrisma.class.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          name: "New Class",
          ownerTeacherId: "teacher-1",
          schoolId: null,
        }),
      }),
    );
    expect(res.createdCount).toBe(1);
  });

  it("builds printable credentials payload and CSV escaping quotes", () => {
    const payload = buildPrintableCredentialsPayload([
      {
        displayName: 'Ada "The Star" Okafor',
        learnerCode: "TL-234567",
        temporaryPassword: "PassWord1!",
        className: "Primary 4A",
      },
    ]);

    expect(payload.count).toBe(1);
    expect(payload.csv).toContain("Display Name,Learner Code,Temporary Password,Class");
    expect(payload.csv).toContain('"Ada ""The Star"" Okafor",TL-234567,PassWord1!,Primary 4A');
  });
});
