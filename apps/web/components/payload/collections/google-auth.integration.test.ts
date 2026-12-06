import fs from "node:fs";
import dns from "node:dns";
import net from "node:net";
import { randomUUID } from "node:crypto";
import { config as loadDotEnv } from "dotenv";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Payload } from "payload";
import type { Role, User } from "@/payload-types";
import {
  findProvisionedUser,
  completeLogin,
  startPayloadSession,
} from "./google-auth";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamily === "function") {
  net.setDefaultAutoSelectFamily(false);
}

if (fs.existsSync(".env")) loadDotEnv({ path: ".env", quiet: true });
if (fs.existsSync(".env.local")) loadDotEnv({ path: ".env.local", override: true, quiet: true });

const integration = describe.skipIf(process.env.PAYLOAD_INTEGRATION_TESTS !== "true");

function extractTokenFromCookieString(cookieString: string, cookieName: string): string {
  const match = new RegExp(`${cookieName}=([^;]+)`).exec(cookieString);
  if (!match?.[1]) {
    throw new Error(`Could not extract token for ${cookieName} from cookie string: ${cookieString}`);
  }
  return match[1];
}

integration("Google OAuth integration & session validation", () => {
  let payload: Payload;
  let adminRole: Role;
  let testAdminUser: User;

  beforeAll(async () => {
    const [{ default: config }, { getPayload }] = await Promise.all([
      import("@/payload.config"),
      import("payload"),
    ]);
    payload = await getPayload({ config });

    const roles = await payload.find({
      collection: "roles",
      where: { name: { equals: "Admin" } },
      depth: 0,
      limit: 1,
      overrideAccess: true,
    });
    const foundAdmin = roles.docs[0];
    if (!foundAdmin) throw new Error("Admin system role is not present.");
    adminRole = foundAdmin;

    testAdminUser = await payload.create({
      collection: "users",
      data: {
        name: "Google Auth Test Admin",
        email: `google-auth-admin-${randomUUID()}@example.invalid`,
        password: randomUUID(),
        roleAssignment: adminRole.id,
        status: "active",
      },
      context: { skipAudit: true, skipInvitationEmail: true },
      draft: false,
      overrideAccess: true,
    });
  }, 30000);

  afterAll(async () => {
    if (payload && testAdminUser) {
      await payload.delete({
        collection: "users",
        id: testAdminUser.id,
        context: { skipAudit: true },
        overrideAccess: true,
      });
    }
    if (payload) await payload.destroy();
  });

  it("accepts token with sec-fetch-site=same-origin and rejects with sec-fetch-site=cross-site", async () => {
    const provisioned = await findProvisionedUser(payload, testAdminUser.email);
    expect("error" in provisioned).toBe(false);
    if ("error" in provisioned) return;

    const sessionResult = await startPayloadSession(payload, provisioned.user);
    expect("error" in sessionResult).toBe(false);
    if ("error" in sessionResult) return;

    const cookiePrefix = payload.config.cookiePrefix ?? "payload";
    const cookieName = `${cookiePrefix}-token`;
    const token = extractTokenFromCookieString(sessionResult.cookieString, cookieName);

    // Call payload.auth with same-origin header: expect user's email back
    const sameOriginResult = await payload.auth({
      headers: new Headers({
        cookie: `${cookieName}=${token}`,
        "sec-fetch-site": "same-origin",
      }),
    });
    expect(sameOriginResult.user).toBeDefined();
    expect(sameOriginResult.user?.email).toBe(testAdminUser.email);

    // Call payload.auth with cross-site header: expect user to be null (CSRF gate rejects cross-site redirect tail)
    const crossSiteResult = await payload.auth({
      headers: new Headers({
        cookie: `${cookieName}=${token}`,
        "sec-fetch-site": "cross-site",
      }),
    });
    expect(crossSiteResult.user).toBeNull();
  }, 30000);

  it("ensures an invited user ends up active in the database after completeLogin followed by startPayloadSession", async () => {
    const invitedUser = await payload.create({
      collection: "users",
      data: {
        name: "Google Auth Invited User",
        email: `google-auth-invited-${randomUUID()}@example.invalid`,
        password: randomUUID(),
        roleAssignment: adminRole.id,
        status: "invited",
      },
      context: { skipAudit: true, skipInvitationEmail: true },
      draft: false,
      overrideAccess: true,
    });
    expect(invitedUser.status).toBe("invited");

    try {
      const provisioned = await findProvisionedUser(payload, invitedUser.email);
      expect("error" in provisioned).toBe(false);
      if ("error" in provisioned) return;

      // completeLogin updates the user in DB to "active"
      await completeLogin(payload, provisioned.user);

      // startPayloadSession must NOT revert status back to "invited"
      const sessionResult = await startPayloadSession(payload, provisioned.user);
      expect("error" in sessionResult).toBe(false);

      const refreshed = await payload.findByID({
        collection: "users",
        id: invitedUser.id,
        depth: 0,
        overrideAccess: true,
      });
      expect(refreshed.status).toBe("active");
    } finally {
      await payload.delete({
        collection: "users",
        id: invitedUser.id,
        context: { skipAudit: true },
        overrideAccess: true,
      });
    }
  }, 30000);
});

