import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockPrisma } = vi.hoisted(() => {
  const rateLimit = {
    findUnique: vi.fn(),
    upsert: vi.fn(),
    update: vi.fn(),
  };
  const learnerProfile = {
    findUnique: vi.fn(),
  };
  const parentLink = {
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    upsert: vi.fn(),
  };
  const parentInviteCode = {
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  };
  const lmsAuditLog = {
    create: vi.fn(),
  };
  const tx = {
    rateLimit,
    learnerProfile,
    parentLink,
    parentInviteCode,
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
  canTransitionParentLink,
  decideParentLink,
  isInviteCodeRedeemable,
  redeemParentInviteCode,
  requestParentLinkByCode,
} from "../parent-linking";
import { hashInviteCode } from "@terralearn/auth";

describe("parent linking state machine", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.rateLimit.findUnique.mockResolvedValue(null);
    mockPrisma.rateLimit.upsert.mockResolvedValue({ count: 1 });
  });

  it("enforces valid ParentLink status transitions", () => {
    expect(canTransitionParentLink("PENDING", "APPROVED")).toBe(true);
    expect(canTransitionParentLink("PENDING", "REJECTED")).toBe(true);
    expect(canTransitionParentLink("PENDING", "REVOKED")).toBe(false);

    expect(canTransitionParentLink("APPROVED", "REVOKED")).toBe(true);
    expect(canTransitionParentLink("APPROVED", "REJECTED")).toBe(false);

    expect(canTransitionParentLink("REJECTED", "PENDING")).toBe(true);
    expect(canTransitionParentLink("REJECTED", "APPROVED")).toBe(false);

    expect(canTransitionParentLink("REVOKED", "PENDING")).toBe(true);
    expect(canTransitionParentLink("REVOKED", "APPROVED")).toBe(false);
  });

  it("validates single-use, non-expired, non-revoked invite codes", () => {
    const future = new Date(Date.now() + 60_000);
    const past = new Date(Date.now() - 60_000);

    expect(isInviteCodeRedeemable({ expiresAt: future, usedAt: null, revokedAt: null })).toBe(true);
    expect(isInviteCodeRedeemable({ expiresAt: past, usedAt: null, revokedAt: null })).toBe(false);
    expect(isInviteCodeRedeemable({ expiresAt: future, usedAt: new Date(), revokedAt: null })).toBe(false);
    expect(isInviteCodeRedeemable({ expiresAt: future, usedAt: null, revokedAt: new Date() })).toBe(false);
    expect(isInviteCodeRedeemable(null)).toBe(false);
  });

  it("returns identical response for existing and non-existing learner codes (anti-enumeration)", async () => {
    mockPrisma.learnerProfile.findUnique.mockResolvedValueOnce(null);
    const nonExistent = await requestParentLinkByCode({
      parentUserId: "parent-1",
      learnerCode: "TL-ZZZZZZ",
    });

    mockPrisma.learnerProfile.findUnique.mockResolvedValueOnce({ id: "lp-1" });
    mockPrisma.parentLink.findUnique.mockResolvedValueOnce(null);
    mockPrisma.parentLink.create.mockResolvedValueOnce({ id: "pl-1", status: "PENDING" });
    const existent = await requestParentLinkByCode({
      parentUserId: "parent-1",
      learnerCode: "TL-ABC234",
    });

    expect(nonExistent).toEqual(existent);
    expect(mockPrisma.lmsAuditLog.create).toHaveBeenCalledTimes(1);
  });

  it("allows only managing teacher or school admin to approve a PENDING parent link", async () => {
    mockPrisma.parentLink.findUnique.mockResolvedValue({
      id: "pl-1",
      parentUserId: "parent-1",
      learnerProfileId: "lp-1",
      status: "PENDING",
      learnerProfile: {
        schoolEnrollments: [{ schoolId: "school-1" }],
        classEnrollments: [{ classId: "class-1" }],
      },
    });

    // Unrelated teacher cannot approve
    await expect(
      decideParentLink({
        actor: { id: "other-teacher", role: "TEACHER", ownedClassIds: ["class-99"] },
        parentLinkId: "pl-1",
        decision: "APPROVED",
      }),
    ).rejects.toThrow("Forbidden");

    // Managing teacher can approve and writes audit log
    mockPrisma.parentLink.update.mockResolvedValueOnce({ id: "pl-1", status: "APPROVED" });
    const result = await decideParentLink({
      actor: { id: "teacher-1", role: "TEACHER", ownedClassIds: ["class-1"] },
      parentLinkId: "pl-1",
      decision: "APPROVED",
    });
    expect(result.status).toBe("APPROVED");
    expect(mockPrisma.lmsAuditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ action: "parent_link.approved" }),
      }),
    );
  });

  it("redeems a valid invite code into an APPROVED link and rejects reuse", async () => {
    const rawCode = "invite-secret-123";
    mockPrisma.parentInviteCode.findUnique.mockResolvedValueOnce({
      id: "inv-1",
      learnerProfileId: "lp-1",
      codeHash: hashInviteCode(rawCode),
      expiresAt: new Date(Date.now() + 60_000),
      usedAt: null,
      revokedAt: null,
      createdByUserId: "teacher-1",
    });
    mockPrisma.parentLink.upsert.mockResolvedValueOnce({
      id: "pl-2",
      status: "APPROVED",
      method: "INVITE_CODE",
    });

    const link = await redeemParentInviteCode({ parentUserId: "parent-2", code: rawCode });
    expect(link.status).toBe("APPROVED");
    expect(mockPrisma.parentInviteCode.update).toHaveBeenCalledTimes(1);

    // Second attempt with already-used code fails uniformly
    mockPrisma.parentInviteCode.findUnique.mockResolvedValueOnce({
      id: "inv-1",
      learnerProfileId: "lp-1",
      codeHash: hashInviteCode(rawCode),
      expiresAt: new Date(Date.now() + 60_000),
      usedAt: new Date(),
      revokedAt: null,
      createdByUserId: "teacher-1",
    });
    await expect(
      redeemParentInviteCode({ parentUserId: "parent-3", code: rawCode }),
    ).rejects.toThrow("Invalid or expired invite code.");
  });
});

