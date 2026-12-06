import fs from "node:fs";
import dns from "node:dns";
import net from "node:net";
import { randomUUID } from "node:crypto";
import { config as loadDotEnv } from "dotenv";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Payload } from "payload";
import { createLocalReq } from "payload";
import type { Role, User } from "@/payload-types";
import { userAfterLogin, userBeforeLogin } from "@/components/payload/collections/user-lifecycle";
import { publishGate } from "@/components/payload/access/publish-gate";
import { canRequest } from "@/components/payload/access/role-access";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamily === "function") {
  net.setDefaultAutoSelectFamily(false);
}

if (fs.existsSync(".env")) loadDotEnv({ path: ".env", quiet: true });
if (fs.existsSync(".env.local")) loadDotEnv({ path: ".env.local", override: true, quiet: true });

const integration = describe.skipIf(process.env.PAYLOAD_INTEGRATION_TESTS !== "true");

function testUser(role: Role | null, status: User["status"], id: number): User {
  return {
    id,
    name: `Permission test ${id}`,
    email: `permission-test-${id}@example.invalid`,
    role: role?.name === "Admin" ? "ADMIN" : "EDITOR",
    roleAssignment: role?.id ?? null,
    status,
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date(0).toISOString(),
    collection: "users",
  };
}

integration("Payload Local API access matrix", () => {
  let payload: Payload;
  let adminRole: Role;
  let editorRole: Role;
  let adminUser: User;
  let editorUser: User;
  let noRoleUser: User;
  let disabledAdmin: User;
  let editorTestUser: User;

  beforeAll(async () => {
    const [{ default: config }, { getPayload }] = await Promise.all([
      import("@/payload.config"),
      import("payload"),
    ]);
    payload = await getPayload({ config });
    const roleResult = await payload.find({ collection: "roles", depth: 0, limit: 20, overrideAccess: true });
    const foundAdmin = roleResult.docs.find((role) => role.name === "Admin");
    const foundEditor = roleResult.docs.find((role) => role.name === "Editor");
    if (!foundAdmin || !foundEditor) throw new Error("Phase 1 system roles were not seeded.");
    adminRole = foundAdmin;
    editorRole = foundEditor;
    const admins = await payload.find({
      collection: "users",
      where: { and: [{ roleAssignment: { equals: adminRole.id } }, { status: { equals: "active" } }] },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    });
    const existingAdmin = admins.docs[0];
    if (!existingAdmin) throw new Error("Expected the migrated development ADMIN user.");
    adminUser = existingAdmin;

    const createdEditor = await payload.create({
      collection: "users",
      data: {
        name: "Phase 1 editor access test",
        email: `phase1-editor-${randomUUID()}@example.invalid`,
        password: randomUUID(),
        roleAssignment: editorRole.id,
        status: "active",
      },
      context: { skipAudit: true, skipInvitationEmail: true },
      draft: false,
      overrideAccess: true,
    });
    expect(createdEditor.status).toBe("invited");
    expect(createdEditor.password).toBeUndefined();
    const loginReq = await createLocalReq({ user: createdEditor }, payload);
    await userAfterLogin({
      collection: payload.collections.users.config,
      context: {},
      req: loginReq,
      token: "integration-test-token",
      user: createdEditor,
    });
    editorTestUser = await payload.findByID({ collection: "users", id: createdEditor.id, depth: 0, overrideAccess: true });
    expect(editorTestUser.status).toBe("active");
    editorUser = editorTestUser;
    noRoleUser = testUser(null, "active", -1003);
    disabledAdmin = testUser(adminRole, "disabled", -1004);
  }, 30000);

  afterAll(async () => {
    if (payload && editorTestUser) {
      await payload.delete({
        collection: "users",
        id: editorTestUser.id,
        context: { skipAudit: true },
        overrideAccess: true,
      });
    }
    if (payload) await payload.destroy();
  });

  it("allows Admins to read Roles and Audit Logs, but denies Editors", async () => {
    const adminRoles = await payload.find({ collection: "roles", limit: 20, overrideAccess: false, user: adminUser });
    expect(adminRoles.docs.length).toBeGreaterThanOrEqual(2);
    await expect(payload.find({ collection: "roles", limit: 20, overrideAccess: false, user: editorUser })).rejects.toThrow();
    await expect(payload.find({ collection: "audit-logs", limit: 1, overrideAccess: false, user: editorUser })).rejects.toThrow();
    await payload.find({ collection: "audit-logs", limit: 1, overrideAccess: false, user: adminUser });
  });

  it("denies anonymous, no-role and disabled users from protected CMS resources", async () => {
    await expect(payload.find({ collection: "roles", limit: 1, overrideAccess: false })).rejects.toThrow();
    await expect(payload.find({ collection: "roles", limit: 1, overrideAccess: false, user: noRoleUser })).rejects.toThrow();
    await expect(payload.find({ collection: "roles", limit: 1, overrideAccess: false, user: disabledAdmin })).rejects.toThrow();
  });

  it("allows Admin audience reads while denying Editors and client writes", async () => {
    for (const collection of ["subscribers", "inquiries", "waitlist"] as const) {
      await payload.find({ collection, limit: 1, overrideAccess: false, user: adminUser });
      await expect(payload.find({ collection, limit: 1, overrideAccess: false, user: editorUser })).rejects.toThrow();
    }
    await expect(payload.create({
      collection: "subscribers",
      data: { email: `denied-${randomUUID()}@example.invalid`, status: "ACTIVE" },
      overrideAccess: false,
      user: adminUser,
    })).rejects.toThrow();
    await expect(payload.create({
      collection: "inquiries",
      data: { name: "Denied test", email: "denied@example.invalid", organization: "Denied test", message: "This is a denied test inquiry.", status: "PENDING" },
      overrideAccess: false,
      user: adminUser,
    })).rejects.toThrow();
    await expect(payload.create({
      collection: "waitlist",
      data: { email: `denied-${randomUUID()}@example.invalid`, role: "OTHER" },
      overrideAccess: false,
      user: adminUser,
    })).rejects.toThrow();
  });

  it("rejects REST-style user creation and Editor role updates through Local API access checks", async () => {
    await expect(payload.create({
      collection: "users",
      data: { name: "Blocked test", email: "blocked@example.invalid", password: "unused", status: "active" },
      draft: false,
      overrideAccess: false,
      user: editorUser,
    })).rejects.toThrow();
    await expect(payload.create({
      collection: "users",
      data: { name: "Bypass invite", email: "bypass@example.invalid", password: "unused", status: "active" },
      draft: false,
      overrideAccess: false,
      user: adminUser,
    })).rejects.toThrow();
    await expect(payload.create({
      collection: "roles",
      data: { name: "Editor-created role" },
      overrideAccess: false,
      user: editorUser,
    })).rejects.toThrow();
    await expect(payload.update({
      collection: "roles",
      id: editorRole.id,
      data: { description: "attempted editor escalation" },
      overrideAccess: false,
      user: editorUser,
    })).rejects.toThrow();
    await expect(payload.update({
      collection: "users",
      id: editorUser.id,
      data: { name: "Editor attempted user edit" },
      overrideAccess: false,
      user: editorUser,
    })).rejects.toThrow();
  });

  it("denies Media deletion to Editors even though they can read and update content media", async () => {
    await expect(payload.find({ collection: "media", limit: 1, depth: 0, overrideAccess: false, user: editorUser })).resolves.toBeDefined();
    const media = await payload.find({ collection: "media", limit: 1, depth: 0, overrideAccess: true });
    const firstMedia = media.docs[0];
    if (!firstMedia) return;
    await expect(payload.delete({
      collection: "media",
      id: firstMedia.id,
      overrideAccess: false,
      user: editorUser,
    })).rejects.toThrow();
  });

  it("keeps the Admin system role immutable through Local API hooks", async () => {
    await expect(payload.update({
      collection: "roles",
      id: adminRole.id,
      data: { description: "attempted system role change" },
      overrideAccess: false,
      user: adminUser,
    })).rejects.toThrow("system Admin role is immutable");
    await expect(payload.delete({
      collection: "roles",
      id: adminRole.id,
      overrideAccess: false,
      user: adminUser,
    })).rejects.toThrow("system Admin role cannot be deleted");
  });

  it("prevents deleting any role assigned to a user and protects the final Admin", async () => {
    await expect(payload.delete({
      collection: "roles",
      id: editorRole.id,
      overrideAccess: false,
      user: adminUser,
    })).rejects.toThrow("assigned to a user");

    await expect(payload.update({
      collection: "users",
      id: adminUser.id,
      data: { roleAssignment: editorRole.id },
      overrideAccess: true,
      user: editorUser,
    })).rejects.toThrow("last active Admin");

    await expect(payload.update({
      collection: "users",
      id: adminUser.id,
      data: { status: "disabled" },
      overrideAccess: true,
      user: editorUser,
    })).rejects.toThrow("last active Admin");

    await expect(payload.delete({
      collection: "users",
      id: adminUser.id,
      overrideAccess: true,
      user: editorUser,
    })).rejects.toThrow("last active Admin");
  }, 30000);

  it("does not allow an Admin to manufacture another system role", async () => {
    await expect(payload.create({
      collection: "roles",
      data: {
        name: "Forged system role",
        isSystem: true,
        permissions: [],
      },
      overrideAccess: false,
      user: adminUser,
    })).rejects.toThrow("System roles can only be created by the role seeder");
  }, 30000);

  it("keeps audit records immutable and denies Editor access to all administration collections", async () => {
    await expect(payload.create({
      collection: "audit-logs",
      data: {
        action: "users.created",
        entityType: "users",
        entityId: "test",
        entityLabel: "test",
      },
      overrideAccess: false,
      user: adminUser,
    })).rejects.toThrow();
    await expect(payload.update({
      collection: "audit-logs",
      id: 1,
      data: { entityLabel: "changed" },
      overrideAccess: false,
      user: adminUser,
    })).rejects.toThrow();
    await expect(payload.delete({
      collection: "audit-logs",
      id: 1,
      overrideAccess: false,
      user: adminUser,
    })).rejects.toThrow();
    const userReadResult = await payload.find({ collection: "users", limit: 10, overrideAccess: false, user: editorUser });
    expect(userReadResult.docs.every((doc) => doc.id === editorUser.id)).toBe(true);
    await expect(payload.find({ collection: "roles", limit: 1, overrideAccess: false, user: editorUser })).rejects.toThrow();
    await expect(payload.find({ collection: "audit-logs", limit: 1, overrideAccess: false, user: editorUser })).rejects.toThrow();
  });

  it("keeps admin-panel access available only to users with an enabled role", async () => {
    const adminAccess = payload.collections.users.config.access?.admin;
    if (!adminAccess) throw new Error("Users admin access control is missing.");
    const adminReq = await createLocalReq({ user: adminUser }, payload);
    const editorReq = await createLocalReq({ user: editorUser }, payload);
    const noRoleReq = await createLocalReq({ user: noRoleUser }, payload);
    const disabledReq = await createLocalReq({ user: disabledAdmin }, payload);
    await expect(adminAccess({ req: adminReq })).resolves.toBe(true);
    await expect(adminAccess({ req: editorReq })).resolves.toBe(true);
    await expect(adminAccess({ req: noRoleReq })).resolves.toBe(false);
    await expect(adminAccess({ req: disabledReq })).resolves.toBe(false);
  });

  it("blocks disabled and role-less users at the login hook", async () => {
    const request = await createLocalReq({}, payload);
    const collection = payload.collections.users.config;
    await expect(userBeforeLogin({ collection, context: {}, req: request, user: disabledAdmin })).rejects.toThrow("disabled");
    await expect(userBeforeLogin({ collection, context: {}, req: request, user: noRoleUser })).rejects.toThrow("role is required");
    await expect(userBeforeLogin({ collection, context: {}, req: request, user: editorUser })).resolves.toBeUndefined();
  });

  it("allows Editor to publish content resources via publishGate", async () => {
    const editorReq = await createLocalReq({ user: editorUser }, payload);
    const adminReq = await createLocalReq({ user: adminUser }, payload);
    const gate = publishGate("videos");
    const collection = payload.collections.videos.config;
    const publishedData = { _status: "published" };

    await expect(gate({ collection, context: {}, data: publishedData, operation: "create", req: editorReq })).resolves.toEqual(publishedData);
    await expect(gate({ collection, context: {}, data: publishedData, operation: "create", req: adminReq })).resolves.toEqual(publishedData);
  });

  it("allows Editor to publish a page", async () => {
    const slug = `editor-page-${randomUUID().slice(0, 8)}`;
    const page = await payload.create({
      collection: "pages",
      data: {
        title: "Editor Published Page",
        slug,
        _status: "published",
        sections: [
          {
            blockType: "hero",
            heading: "Hero Heading",
            subheading: "Hero Subheading",
            primaryLink: { label: "Explore", url: "/explore" },
            secondaryLink: { label: "Contact", url: "/contact" },
          },
        ],
      },
      overrideAccess: false,
      user: editorUser,
    });
    expect(page.id).toBeDefined();
    expect(page._status).toBe("published");

    await payload.delete({ collection: "pages", id: page.id, overrideAccess: true });
  });

  it("allows Editor to edit Home global", async () => {
    const originalHome = await payload.findGlobal({ slug: "home", depth: 0, overrideAccess: true });
    const updated = await payload.updateGlobal({
      slug: "home",
      data: {
        seo: {
          metaTitle: "Updated Home Meta Title",
        },
      },
      overrideAccess: false,
      user: editorUser,
    });
    expect(updated).toBeDefined();

    if (originalHome) {
      await payload.updateGlobal({
        slug: "home",
        data: {
          seo: {
            metaTitle: originalHome.seo?.metaTitle ?? undefined,
          },
        },
        overrideAccess: true,
      });
    }
  });

  it("ensures Editor cannot read other users", async () => {
    const results = await payload.find({
      collection: "users",
      limit: 10,
      overrideAccess: false,
      user: editorUser,
    });
    expect(results.docs.length).toBeGreaterThan(0);
    expect(results.docs.every((u) => u.id === editorUser.id)).toBe(true);

    await expect(payload.findByID({
      collection: "users",
      id: adminUser.id,
      overrideAccess: false,
      user: editorUser,
    })).rejects.toThrow();
  });

  it("ensures a user with no role cannot sign in", async () => {
    const request = await createLocalReq({}, payload);
    const collection = payload.collections.users.config;
    await expect(userBeforeLogin({ collection, context: {}, req: request, user: noRoleUser })).rejects.toThrow("role is required");
  });

  it("ensures the last Admin cannot be disabled", async () => {
    await expect(payload.update({
      collection: "users",
      id: adminUser.id,
      data: { status: "disabled" },
      overrideAccess: true,
      user: editorUser,
    })).rejects.toThrow("last active Admin");
  });

  it("applies role permission changes on the next Local API request", async () => {
    const customRole = await payload.create({
      collection: "roles",
      data: {
        name: "TestCustomPermRole",
        description: "Custom role for testing permission changes",
        isSystem: false,
      },
      draft: false,
      overrideAccess: true,
    });
    const customUser = await payload.create({
      collection: "users",
      data: {
        name: "Custom Perm User",
        email: "custom-perm-test@terralearn.org",
        password: "TemporaryPassword123!",
        roleAssignment: customRole.id,
        status: "active",
      },
      context: { skipAudit: true, skipInvitationEmail: true },
      draft: false,
      overrideAccess: true,
    });

    const originalPermissions = customRole.permissions ?? [];
    const grantedPermissions = originalPermissions.map((permission) =>
      permission.resource === "videos" ? { ...permission, publish: true } : permission,
    );

    try {
      await payload.update({
        collection: "roles",
        id: customRole.id,
        data: { permissions: grantedPermissions },
        overrideAccess: true,
      });
      const afterGrantReq = await createLocalReq({ user: customUser }, payload);
      await expect(canRequest(afterGrantReq, "videos", "publish")).resolves.toBe(true);

      await payload.update({
        collection: "roles",
        id: customRole.id,
        data: { permissions: originalPermissions },
        overrideAccess: true,
      });
      const afterRevokeReq = await createLocalReq({ user: customUser }, payload);
      await expect(canRequest(afterRevokeReq, "videos", "publish")).resolves.toBe(false);
    } finally {
      await payload.delete({ collection: "users", id: customUser.id, overrideAccess: true });
      await payload.delete({ collection: "roles", id: customRole.id, overrideAccess: true });
    }
  }, 30000);
});
