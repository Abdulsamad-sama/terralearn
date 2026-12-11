import { describe, expect, it } from "vitest";
import { prisma } from "@terralearn/db";

const shouldRunIntegration = process.env.LMS_INTEGRATION_TESTS === "true";

describe.skipIf(!shouldRunIntegration)("LMS Phase 3 database integration", () => {
  it("can query SchoolTeacherInvite and LearnerProfile import columns in lms schema", async () => {
    const inviteCount = await prisma.schoolTeacherInvite.count();
    expect(typeof inviteCount).toBe("number");

    const learnerCount = await prisma.learnerProfile.count({
      where: { importKey: null },
    });
    expect(typeof learnerCount).toBe("number");
  });
});

