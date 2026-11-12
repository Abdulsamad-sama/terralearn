import fs from "node:fs";
import dns from "node:dns";
import net from "node:net";
import { randomUUID } from "node:crypto";
import { config as loadDotEnv } from "dotenv";
import { beforeAll, describe, expect, it } from "vitest";
import type { Payload } from "payload";
import type { Role, User } from "@/payload-types";
import { inviteUser } from "./invite-user";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamily === "function") {
  net.setDefaultAutoSelectFamily(false);
}

if (fs.existsSync(".env")) loadDotEnv({ path: ".env", quiet: true });
if (fs.existsSync(".env.local")) loadDotEnv({ path: ".env.local", override: true, quiet: true });

const integration = describe.skipIf(process.env.PAYLOAD_INTEGRATION_TESTS !== "true");

integration("CMS user invitation flow", () => {
  let payload: Payload;
  let adminRole: Role;
  let editorRole: Role;
  let adminUser: User;

  beforeAll(async () => {
    const [{ default: config }, { getPayload }] = await Promise.all([
      import("@/payload.config"),
      import("payload"),
    ]);
    payload = await getPayload({ config });

    const rolesResult = await payload.find({
      collection: "roles",
      depth: 0,
      limit: 20,
      overrideAccess: true,
    });
    const foundAdmin = rolesResult.docs.find((r) => r.name === "Admin");
    const foundEditor = rolesResult.docs.find((r) => r.name === "Editor");
    if (!foundAdmin || !foundEditor) throw new Error("System roles were not found.");
    adminRole = foundAdmin;
    editorRole = foundEditor;

    const admins = await payload.find({
      collection: "users",
      where: {
        and: [
          { roleAssignment: { equals: adminRole.id } },
          { status: { equals: "active" } },
        ],
      },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    });
    const existingAdmin = admins.docs[0];
    if (!existingAdmin) throw new Error("Expected an active admin user.");
    adminUser = existingAdmin;
  });

  it("creates invited user, sends 72h token, resets password, logs in, and enforces single-use", async () => {
    const email = `invite-flow-${randomUUID()}@example.invalid`;
    const captured: { to: string; subject: string; html: string; text: string }[] = [];
    const sendMail = async (args: { to: string; subject: string; html: string; text: string }) => {
      captured.push(args);
      return { id: "test-msg-id" };
    };

    let createdUserId: number | null = null;
    try {
      const result = await inviteUser({
        payload,
        actor: adminUser,
        input: { name: "Invited Test User", email, roleAssignment: editorRole.id },
        sendMail,
      });

      expect(result.success).toBe(true);
      if (!result.success) return;
      createdUserId = result.data.id;
      expect(result.data.status).toBe("invited");

      // Verify user has status "invited"
      const userBefore = await payload.findByID({
        collection: "users",
        id: createdUserId,
        depth: 0,
        overrideAccess: true,
      });
      expect(userBefore.status).toBe("invited");

      // Verify stored token expiration is ~72 hours ahead
      const userDoc = await payload.db.findOne<{ id: number; resetPasswordExpiration?: string | Date }>({
        collection: "users",
        where: { id: { equals: createdUserId } },
      });
      expect(userDoc?.resetPasswordExpiration).toBeDefined();
      const inviteExpirationMs = new Date(
        userDoc!.resetPasswordExpiration as string | Date,
      ).getTime();
      const nowMs = Date.now();
      const inviteHoursAhead = (inviteExpirationMs - nowMs) / (1000 * 60 * 60);
      expect(inviteHoursAhead).toBeGreaterThan(71);
      expect(inviteHoursAhead).toBeLessThan(73);

      // Extract token from captured email
      expect(captured).toHaveLength(1);
      const emailContent = captured[0]!;
      const match = emailContent.text.match(/\/admin\/reset\/([^\s]+)/);
      expect(match).not.toBeNull();
      const token = decodeURIComponent(match![1]!);

      // Reset password with the one-time token
      const resetResult = await payload.resetPassword({
        collection: "users",
        data: { token, password: "New-Pass-12345!" },
        overrideAccess: true,
      });
      expect(resetResult.token).toBeDefined();

      // Login succeeds and afterLogin hook flips status to active
      const loginResult = await payload.login({
        collection: "users",
        data: { email, password: "New-Pass-12345!" },
      });
      expect(loginResult.token).toBeDefined();
      expect(loginResult.user?.status).toBe("active");

      // Using the same token a second time fails
      await expect(
        payload.resetPassword({
          collection: "users",
          data: { token, password: "Another-Pass-12345!" },
          overrideAccess: true,
        }),
      ).rejects.toThrow();
    } finally {
      if (createdUserId !== null) {
        await payload
          .delete({ collection: "users", id: createdUserId, overrideAccess: true })
          .catch(() => undefined);
      }
    }
  });

  it("normal forgotPassword has ~1 hour expiry compared to 72h invitation", async () => {
    const normalEmail = `normal-reset-${randomUUID()}@example.invalid`;
    let normalUserId: number | null = null;
    try {
      const normalUser = await payload.create({
        collection: "users",
        data: {
          name: "Normal Reset Test User",
          email: normalEmail,
          password: "InitialPassword-123!",
          roleAssignment: editorRole.id,
          status: "active",
        },
        draft: false,
        overrideAccess: true,
      });
      normalUserId = normalUser.id;

      await payload.forgotPassword({
        collection: "users",
        data: { email: normalEmail },
        disableEmail: true,
        overrideAccess: true,
      });

      const normalDoc = await payload.db.findOne<{ id: number; resetPasswordExpiration?: string | Date }>({
        collection: "users",
        where: { id: { equals: normalUserId } },
      });
      expect(normalDoc?.resetPasswordExpiration).toBeDefined();
      const normalExpirationMs = new Date(
        normalDoc!.resetPasswordExpiration as string | Date,
      ).getTime();
      const nowMs = Date.now();
      const normalHoursAhead = (normalExpirationMs - nowMs) / (1000 * 60 * 60);
      expect(normalHoursAhead).toBeGreaterThan(0.8);
      expect(normalHoursAhead).toBeLessThan(1.2);
    } finally {
      if (normalUserId !== null) {
        await payload
          .delete({ collection: "users", id: normalUserId, overrideAccess: true })
          .catch(() => undefined);
      }
    }
  });

  it("returns 409 when inviting an email that already exists", async () => {
    const duplicateEmail = `dup-user-${randomUUID()}@example.invalid`;
    let existingUserId: number | null = null;
    try {
      const firstResult = await inviteUser({
        payload,
        actor: adminUser,
        input: { name: "First User", email: duplicateEmail, roleAssignment: editorRole.id },
        sendMail: async () => ({ id: "1" }),
      });
      expect(firstResult.success).toBe(true);
      if (firstResult.success) existingUserId = firstResult.data.id;

      const secondResult = await inviteUser({
        payload,
        actor: adminUser,
        input: { name: "Duplicate User", email: duplicateEmail, roleAssignment: editorRole.id },
        sendMail: async () => ({ id: "2" }),
      });
      expect(secondResult.success).toBe(false);
      expect(secondResult.status).toBe(409);
      if (!secondResult.success) {
        expect(secondResult.error).toBe("An account with this email already exists");
      }
    } finally {
      if (existingUserId !== null) {
        await payload
          .delete({ collection: "users", id: existingUserId, overrideAccess: true })
          .catch(() => undefined);
      }
    }
  });

  it("cleans up user and returns 502 with provider error when sendMail rejects", async () => {
    const failEmail = `sendmail-fail-${randomUUID()}@example.invalid`;
    const failResult = await inviteUser({
      payload,
      actor: adminUser,
      input: { name: "Fail User", email: failEmail, roleAssignment: editorRole.id },
      sendMail: async () => {
        throw new Error("Resend domain not verified");
      },
    });

    expect(failResult.success).toBe(false);
    expect(failResult.status).toBe(502);
    if (!failResult.success) {
      expect(failResult.error).toContain(
        "Invitation email could not be sent: Resend domain not verified",
      );
      expect(failResult.error).not.toContain("/reset/");
    }

    // Verify user was deleted
    const check = await payload.find({
      collection: "users",
      where: { email: { equals: failEmail } },
      overrideAccess: true,
    });
    expect(check.totalDocs).toBe(0);
  });
});
