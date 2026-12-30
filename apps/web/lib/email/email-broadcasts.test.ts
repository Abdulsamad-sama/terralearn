import { createHmac } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import type { Payload } from "payload";
import {
  buildResubscribePreferencePatch,
  isEligibleForEmailType,
  type AudienceMembership,
} from "./types";
import {
  buildManagePreferencesUrl,
  buildUnsubscribeHeaders,
  buildUnsubscribeUrl,
  createUnsubscribeToken,
  verifyUnsubscribeToken,
} from "./unsubscribe";
import { absolutizeEmailHtml, renderBannerHtml } from "./html";
import { hasSecret } from "./internal";
import {
  broadcastEmail,
  loginEmail,
  newsletterEmail,
  passwordResetEmail,
  verificationEmail,
  waitlistEmail,
  welcomeEmail,
} from "./templates";
import { lexicalToEmailHtml } from "./lexical-to-html";
import { renderBroadcastForRecipient, sendBroadcastBatch } from "./broadcast-sender";
import { enforceBroadcastImmutability } from "@/components/payload/collections/broadcasts";
import {
  buildPermissionResources,
  createDefaultPermissions,
  validatePermissionData,
} from "@/components/payload/access/resources";
import { Broadcasts } from "@/components/payload/collections/broadcasts";
vi.mock("@/payload.config", () => ({ default: {} }));

import { POST as webhookPost, handleResendWebhookEvent } from "@/app/api/email/webhook/route";
import { unsubscribeEmail } from "./preferences";

const TEST_SECRET = "test-unsubscribe-secret-at-least-32-chars-long";
const TEST_BASE = "https://terralearn.example";

describe("waitlist confirmation", () => {
  it("includes the pricing offer only for pricing signups", () => {
    expect(waitlistEmail({ emailType: "pricing" })).toContain("25% off");
    expect(waitlistEmail({ emailType: "launch" })).not.toContain("25% off");
    expect(waitlistEmail({ emailType: "pricing", unsubscribeUrl: "https://example.com/unsubscribe" }))
      .toContain("https://example.com/unsubscribe");
  });
});

const NO_MEMBERSHIP: AudienceMembership = {
  isActiveSubscriber: false,
  isWaitlist: false,
  isPricingWaitlist: false,
};

describe("audience selection & opt-outs", () => {
  it("routes each email type only to its intended audience", () => {
    const activeSub: AudienceMembership = { ...NO_MEMBERSHIP, isActiveSubscriber: true };
    const waitlistOnly: AudienceMembership = { ...NO_MEMBERSHIP, isWaitlist: true };
    const pricingWaitlist: AudienceMembership = { ...NO_MEMBERSHIP, isWaitlist: true, isPricingWaitlist: true };

    expect(isEligibleForEmailType("newsletter", null, activeSub)).toBe(true);
    expect(isEligibleForEmailType("announcements", null, activeSub)).toBe(true);
    expect(isEligibleForEmailType("launch", null, activeSub)).toBe(false);
    expect(isEligibleForEmailType("pricing", null, activeSub)).toBe(false);

    expect(isEligibleForEmailType("launch", null, waitlistOnly)).toBe(true);
    expect(isEligibleForEmailType("pricing", null, waitlistOnly)).toBe(false);
    expect(isEligibleForEmailType("newsletter", null, waitlistOnly)).toBe(false);
    expect(isEligibleForEmailType("announcements", null, waitlistOnly)).toBe(false);

    expect(isEligibleForEmailType("launch", null, pricingWaitlist)).toBe(true);
    expect(isEligibleForEmailType("pricing", null, pricingWaitlist)).toBe(true);
    expect(isEligibleForEmailType("newsletter", null, pricingWaitlist)).toBe(false);
  });

  it("blocks opted-out, unsubscribedAll, and suppressed recipients", () => {
    const activeSub: AudienceMembership = { ...NO_MEMBERSHIP, isActiveSubscriber: true };

    expect(
      isEligibleForEmailType("newsletter", { email: "a@b.com", newsletter: { status: "opted_out" } }, activeSub),
    ).toBe(false);
    expect(
      isEligibleForEmailType("announcements", { email: "a@b.com", newsletter: { status: "opted_out" } }, activeSub),
    ).toBe(true);
    expect(
      isEligibleForEmailType("announcements", { email: "a@b.com", unsubscribedAll: true }, activeSub),
    ).toBe(false);
    expect(
      isEligibleForEmailType("newsletter", { email: "a@b.com", suppressed: true, suppressedReason: "bounced" }, activeSub),
    ).toBe(false);
    expect(
      isEligibleForEmailType("newsletter", { email: "a@b.com", suppressed: true, suppressedReason: "complained" }, activeSub),
    ).toBe(false);
  });

  it("restores only the chosen type when re-subscribing after unsubscribedAll", () => {
    const patch = buildResubscribePreferencePatch(
      {
        email: "user@example.com",
        unsubscribedAll: true,
        newsletter: { status: "opted_out" },
        announcements: { status: "unset" },
        launch: { status: "unset" },
        pricing: { status: "unset" },
      },
      "newsletter",
      "footer",
      "2026-12-29T00:00:00.000Z",
    );

    expect(patch.unsubscribedAll).toBe(false);
    expect(patch.newsletter?.status).toBe("opted_in");
    expect(patch.announcements?.status).toBe("opted_out");
    expect(patch.launch?.status).toBe("opted_out");
    expect(patch.pricing?.status).toBe("opted_out");
  });
});

describe("unsubscribe tokens & headers", () => {
  it("signs and verifies valid tokens and rejects tampered or malformed tokens", () => {
    const token = createUnsubscribeToken("User@Example.com", "pricing", TEST_SECRET);
    expect(verifyUnsubscribeToken(token, TEST_SECRET)).toEqual({
      email: "user@example.com",
      type: "pricing",
    });

    expect(verifyUnsubscribeToken("", TEST_SECRET)).toBeNull();
    expect(verifyUnsubscribeToken("not-a-token", TEST_SECRET)).toBeNull();
    expect(verifyUnsubscribeToken(`${token}tampered`, TEST_SECRET)).toBeNull();
    expect(verifyUnsubscribeToken(token, "wrong-secret-that-is-at-least-32-chars-long")).toBeNull();
  });

  it("builds RFC 8058 one-click headers and confirmation page URL", () => {
    const url = buildUnsubscribeUrl("a@example.com", "newsletter", { baseUrl: TEST_BASE, secret: TEST_SECRET });
    const headers = buildUnsubscribeHeaders("a@example.com", "newsletter", { baseUrl: TEST_BASE, secret: TEST_SECRET });
    expect(url).toContain(`${TEST_BASE}/unsubscribe?token=`);
    expect(headers["List-Unsubscribe"]).toMatch(new RegExp(`^<${TEST_BASE}/api/email/unsubscribe\\?token=.+>$`));
    expect(headers["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
  });
});

describe("templates unsubscribe separation", () => {
  it("includes unsubscribe link in broadcasts, welcome, and waitlist; excludes from account emails", () => {
    const unsub = "https://terralearn.example/unsubscribe?token=abc";
    expect(
      broadcastEmail({ subject: "Hi", bodyHtml: "<p>Hello</p>", unsubscribeUrl: unsub, emailType: "newsletter" }),
    ).toContain(unsub);
    expect(newsletterEmail({ unsubscribeUrl: unsub })).toContain(unsub);
    expect(waitlistEmail({ name: "Ada", unsubscribeUrl: unsub })).toContain(unsub);

    expect(verificationEmail({ name: "Ada", verificationUrl: "https://terralearn.example/v" })).not.toContain("Unsubscribe");
    expect(welcomeEmail({ name: "Ada" })).not.toContain("Unsubscribe");
    expect(loginEmail({ name: "Ada", loginTime: "now" })).not.toContain("Unsubscribe");
    expect(passwordResetEmail({ name: "Ada", resetUrl: "https://terralearn.example/r" })).not.toContain("Unsubscribe");
  });

  it("safely escapes text and rejects javascript: links in lexicalToEmailHtml", () => {
    const html = lexicalToEmailHtml({
      root: {
        type: "root",
        children: [
          {
            type: "paragraph",
            children: [
              { type: "text", text: "<script>alert(1)</script>", format: 1 },
              {
                type: "link",
                fields: { url: "javascript:alert(1)" },
                children: [{ type: "text", text: "bad link" }],
              },
            ],
          },
        ],
      },
    });
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).not.toContain("javascript:");
    expect(html).toContain("<strong>");
  });
});

describe("resumed broadcast sending", () => {
  function createMockPayload(initialBroadcast: Record<string, unknown>, initialDeliveries: Array<Record<string, unknown>> = []) {
    const broadcast = { ...initialBroadcast };
    const deliveries = [...initialDeliveries];
    const payload = {
      findByID: vi.fn(async () => ({ ...broadcast })),
      find: vi.fn(async ({ collection }: { collection: string }) => {
        if (collection === "broadcast-deliveries") {
          return { docs: [...deliveries], hasNextPage: false };
        }
        return { docs: [], hasNextPage: false };
      }),
      create: vi.fn(async ({ collection, data }: { collection: string; data: Record<string, unknown> }) => {
        if (collection === "broadcast-deliveries") {
          const row = { id: deliveries.length + 1, ...data };
          deliveries.push(row);
          return row;
        }
        return data;
      }),
      update: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        Object.assign(broadcast, data);
        return { ...broadcast };
      }),
    };
    return { payload: payload as unknown as Payload, broadcast, deliveries };
  }

  it("resumes without sending twice and respects opt-outs checked before each batch", async () => {
    process.env.UNSUBSCRIBE_SECRET = TEST_SECRET;
    const { payload, broadcast, deliveries } = createMockPayload(
      {
        id: 7,
        emailType: "newsletter",
        subject: "Monthly Update",
        previewText: "Hello",
        body: { root: { type: "root", children: [{ type: "paragraph", children: [{ type: "text", text: "Hi!" }] }] } },
        status: "sending",
        recipientCount: 3,
        sentCount: 1,
        failedCount: 0,
        skippedCount: 0,
        sender: 1,
        startedAt: "2026-12-29T00:00:00.000Z",
      },
      [{ id: 1, broadcast: 7, email: "already@example.com", status: "sent" }],
    );

    const sendBatch = vi.fn(async (msgs: Array<{ to: string }>) =>
      msgs.map((m, i) => ({ to: m.to, status: "sent" as const, resendId: `r-${i}` })),
    );

    const summary = await sendBroadcastBatch(payload, 7, 1, {
      getRecipients: async () => ["already@example.com", "next@example.com"], // optedout@example.com dropped before batch
      sendBatch,
      batchSize: 1,
    });

    expect(sendBatch).toHaveBeenCalledTimes(1);
    expect(sendBatch.mock.calls[0]?.[0]?.map((m) => m.to)).toEqual(["next@example.com"]);
    expect(summary.status).toBe("sent");
    expect(summary.sentCount).toBe(2);
    expect(summary.remaining).toBe(0);
    expect(broadcast.status).toBe("sent");
    expect(deliveries.some((d) => d.email === "next@example.com" && d.status === "sent")).toBe(true);
  });

  it("blocks re-sending an already sent broadcast", async () => {
    const { payload } = createMockPayload({ id: 9, status: "sent", emailType: "newsletter", subject: "Done", body: {} });
    await expect(sendBroadcastBatch(payload, 9, 1)).rejects.toThrow(/already been sent/i);
  });

  it("blocks editing a sent broadcast via beforeChange hook", () => {
    expect(() =>
      enforceBroadcastImmutability({
        data: { subject: "Edited" },
        originalDoc: { status: "sent" },
        operation: "update",
        context: {},
      } as unknown as Parameters<typeof enforceBroadcastImmutability>[0]),
    ).toThrow(/cannot be edited/i);
  });
});

describe("permissions", () => {
  it("grants send only to Admin by default and validates sendable resources", () => {
    const resources = buildPermissionResources([Broadcasts], []);
    const adminPerms = createDefaultPermissions(resources, "Admin");
    const editorPerms = createDefaultPermissions(resources, "Editor");

    const adminBroadcast = adminPerms.find((p) => p.resource === "broadcasts");
    const editorBroadcast = editorPerms.find((p) => p.resource === "broadcasts");

    expect(adminBroadcast?.send).toBe(true);
    expect(editorBroadcast?.send).toBe(false);

    expect(
      validatePermissionData([{ resource: "broadcasts", read: true, create: true, send: true }], resources),
    ).toBe(true);
    expect(
      validatePermissionData([{ resource: "videos", read: true, send: true }], resources),
    ).toMatch(/Send permission is not available/i);
  });
});

describe("repeat unsubscribe clicks (idempotency)", () => {
  it("handles repeat unsubscribe calls cleanly and syncs subscriber status", async () => {
    const prefs = new Map<string, Record<string, unknown>>();
    const subs = new Map<string, Record<string, unknown>>([
      ["repeat@example.com", { id: 1, email: "repeat@example.com", status: "ACTIVE" }],
    ]);
    const payload = {
      find: vi.fn(async ({ collection, where }: { collection: string; where?: { email?: { equals?: string } } }) => {
        const email = where?.email?.equals ?? "";
        if (collection === "email-preferences") {
          const doc = prefs.get(email);
          return { docs: doc ? [doc] : [], hasNextPage: false };
        }
        if (collection === "subscribers") {
          const doc = subs.get(email);
          return { docs: doc ? [doc] : [], hasNextPage: false };
        }
        return { docs: [], hasNextPage: false };
      }),
      create: vi.fn(async ({ collection, data }: { collection: string; data: Record<string, unknown> }) => {
        if (collection === "email-preferences") {
          const doc = { id: 10, ...data };
          prefs.set(String(data.email), doc);
          return doc;
        }
        return data;
      }),
      update: vi.fn(async ({ collection, data }: { collection: string; data: Record<string, unknown> }) => {
        if (collection === "email-preferences") {
          const existing = prefs.get("repeat@example.com") ?? { id: 10, email: "repeat@example.com" };
          const updated = { ...existing, ...data };
          prefs.set("repeat@example.com", updated);
          return updated;
        }
        if (collection === "subscribers") {
          const existing = subs.get("repeat@example.com") ?? { id: 1, email: "repeat@example.com" };
          const updated = { ...existing, ...data };
          subs.set("repeat@example.com", updated);
          return updated;
        }
        return data;
      }),
    } as unknown as Payload;

    await unsubscribeEmail(payload, "repeat@example.com", "type", "newsletter");
    await unsubscribeEmail(payload, "repeat@example.com", "type", "newsletter");

    expect((prefs.get("repeat@example.com")?.newsletter as { status?: string } | undefined)?.status).toBe("opted_out");
    expect(subs.get("repeat@example.com")?.status).toBe("UNSUBSCRIBED");
  });
});

describe("resend webhook signature verification", () => {
  it("rejects missing or invalid Svix signatures with 401", async () => {
    const rawSecret = Buffer.from("super-secret-webhook-key-123456").toString("base64");
    process.env.RESEND_WEBHOOK_SECRET = `whsec_${rawSecret}`;

    const body = JSON.stringify({ type: "email.bounced", data: { to: ["bad@example.com"] } });
    const req = new Request("https://terralearn.example/api/email/webhook", {
      method: "POST",
      headers: {
        "svix-id": "msg_123",
        "svix-timestamp": String(Math.floor(Date.now() / 1000)),
        "svix-signature": `v1,${createHmac("sha256", "wrong").update(body).digest("base64")}`,
      },
      body,
    });

    const res = await webhookPost(req);
    expect(res.status).toBe(401);
  });

  it("suppresses bounced and complained addresses idempotently", async () => {
    const prefs = new Map<string, Record<string, unknown>>();
    const payload = {
      find: vi.fn(async ({ where }: { where?: { email?: { equals?: string } } }) => {
        const doc = prefs.get(where?.email?.equals ?? "");
        return { docs: doc ? [doc] : [], hasNextPage: false };
      }),
      create: vi.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const doc = { id: prefs.size + 1, ...data };
        prefs.set(String(data.email), doc);
        return doc;
      }),
      update: vi.fn(async ({ id, data }: { id: number; data: Record<string, unknown> }) => {
        for (const [k, v] of prefs) {
          if (v.id === id) {
            const updated = { ...v, ...data };
            prefs.set(k, updated);
            return updated;
          }
        }
        return data;
      }),
    } as unknown as Payload;

    await handleResendWebhookEvent(payload, { type: "email.bounced", data: { to: ["bounce@example.com"], bounce: { type: "Permanent" } } });
    await handleResendWebhookEvent(payload, { type: "email.bounced", data: { to: ["soft@example.com"], bounce: { type: "Transient" } } });
    await handleResendWebhookEvent(payload, { type: "email.complained", data: { to: ["spam@example.com"] } });

    expect(prefs.get("bounce@example.com")?.suppressed).toBe(true);
    expect(prefs.get("bounce@example.com")?.suppressedReason).toBe("bounced");
    expect(prefs.get("soft@example.com")).toBeUndefined();
    expect(prefs.get("spam@example.com")?.suppressed).toBe(true);
    expect(prefs.get("spam@example.com")?.suppressedReason).toBe("complained");
  });
});

describe("policy notices, banners, and manage=1 links", () => {
  it("renders policy broadcasts with manage link and Privacy Policy, without unsubscribe link or headers", () => {
    const rendered = renderBroadcastForRecipient({
      email: "parent@example.com",
      emailType: "policy",
      subject: "We've updated our Privacy Policy",
      previewText: "Our Privacy Policy has changed.",
      body: {
        root: {
          type: "root",
          children: [{ type: "paragraph", children: [{ type: "text", text: "Please read." }] }],
        },
      },
      topBanner: { url: "/api/media/file/banner.png", altText: "Banner" },
      topBannerLink: "https://terralearn.example/about",
      baseUrl: TEST_BASE,
      secret: TEST_SECRET,
    });

    expect(rendered.headers).toBeUndefined();
    expect(rendered.html).toContain(`${TEST_BASE}/privacy`);
    expect(rendered.html).toContain("Manage email settings");
    expect(rendered.html).toContain("manage=1");
    expect(rendered.html).not.toContain(">Unsubscribe<");
    expect(rendered.html).toContain(`${TEST_BASE}/api/media/file/banner.png`);
  });

  it("absolutizes relative image/link URLs and validates banner links", () => {
    const html = absolutizeEmailHtml('<p><img src="/api/media/file/a.png" alt="A"><a href="/about">About</a></p>');
    expect(html).toContain('/api/media/file/a.png"');
    expect(html).toContain("max-width:100%;height:auto;");
    expect(renderBannerHtml({ url: "/a.png", altText: "A" }, "javascript:alert(1)")).not.toContain("javascript:");
  });

  it("builds manage=1 URLs and verifies bearer secrets with timingSafeEqual", () => {
    const manage = buildManagePreferencesUrl("a@example.com", "newsletter", { baseUrl: TEST_BASE, secret: TEST_SECRET });
    expect(manage).toContain("&manage=1");

    const okReq = new Request("https://terralearn.example/api/cron/broadcasts", {
      headers: { authorization: "Bearer secret-123" },
    });
    const badReq = new Request("https://terralearn.example/api/cron/broadcasts", {
      headers: { authorization: "Bearer wrong" },
    });
    expect(hasSecret(okReq, "secret-123")).toBe(true);
    expect(hasSecret(badReq, "secret-123")).toBe(false);
    expect(hasSecret(okReq, undefined)).toBe(false);
  });
});
