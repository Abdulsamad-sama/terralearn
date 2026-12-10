import { beforeEach, describe, expect, it, vi } from "vitest";

const { store, mockPrisma } = vi.hoisted(() => {
  const store = new Map<string, { key: string; count: number; lastRequest: bigint }>();

  const rateLimit = {
    findUnique: vi.fn(async ({ where }: { where: { key: string } }) => {
      return store.get(where.key) ?? null;
    }),
    upsert: vi.fn(
      async ({
        where,
        create,
        update,
      }: {
        where: { key: string };
        create: { key: string; count: number; lastRequest: bigint };
        update: { count: number; lastRequest: bigint };
      }) => {
        const existing = store.get(where.key);
        const next = existing
          ? { key: where.key, count: update.count, lastRequest: update.lastRequest }
          : { ...create };
        store.set(where.key, next);
        return next;
      },
    ),
    update: vi.fn(
      async ({
        where,
        data,
      }: {
        where: { key: string };
        data: { count: number; lastRequest: bigint };
      }) => {
        const existing = store.get(where.key);
        if (!existing) throw new Error("Missing rateLimit row");
        const next = { ...existing, ...data };
        store.set(where.key, next);
        return next;
      },
    ),
    deleteMany: vi.fn(async ({ where }: { where: { key: string } }) => {
      const existed = store.delete(where.key);
      return { count: existed ? 1 : 0 };
    }),
  };

  const tx = { rateLimit };
  return {
    store,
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
  checkIdentifierSignInThrottle,
  clearFailedSignInAttempts,
  computeProgressiveDelaySeconds,
  getSignInIpRateLimitMax,
  MIN_SIGN_IN_IP_RATE_LIMIT_MAX,
  recordFailedSignInAttempt,
} from "../sign-in-throttle";
import { auth } from "../auth";

describe("sign-in IP ceiling and per-identifier throttle", () => {
  beforeEach(() => {
    store.clear();
    vi.clearAllMocks();
  });

  it("enforces at least 120 req/min per IP and respects higher env configuration", () => {
    expect(getSignInIpRateLimitMax(undefined)).toBe(120);
    expect(getSignInIpRateLimitMax("")).toBe(120);
    expect(getSignInIpRateLimitMax("not-a-number")).toBe(120);
    expect(getSignInIpRateLimitMax("10")).toBe(120);
    expect(getSignInIpRateLimitMax("240")).toBe(240);

    const rules = auth.options.rateLimit?.customRules;
    expect(rules?.["/sign-in/email"]).toEqual({
      window: 60,
      max: expect.any(Number),
    });
    expect(rules?.["/sign-in/username"]).toEqual({
      window: 60,
      max: expect.any(Number),
    });
    expect((rules?.["/sign-in/email"] as { max: number }).max).toBeGreaterThanOrEqual(
      MIN_SIGN_IN_IP_RATE_LIMIT_MAX,
    );
    expect((rules?.["/sign-in/username"] as { max: number }).max).toBeGreaterThanOrEqual(
      MIN_SIGN_IN_IP_RATE_LIMIT_MAX,
    );
  });

  it("computes progressive delay only after 5 failed attempts, capped at 60s", () => {
    expect(computeProgressiveDelaySeconds(0)).toBe(0);
    expect(computeProgressiveDelaySeconds(4)).toBe(0);
    expect(computeProgressiveDelaySeconds(5)).toBe(5);
    expect(computeProgressiveDelaySeconds(6)).toBe(10);
    expect(computeProgressiveDelaySeconds(7)).toBe(20);
    expect(computeProgressiveDelaySeconds(8)).toBe(40);
    expect(computeProgressiveDelaySeconds(9)).toBe(60);
    expect(computeProgressiveDelaySeconds(15)).toBe(60);
  });

  it("throttles an identifier after 5 failed attempts with progressive delay and resets on success", async () => {
    const t0 = 1_700_000_000_000;

    // First 4 failures: still allowed
    for (let i = 1; i <= 4; i += 1) {
      await recordFailedSignInAttempt("username", "TL-234567", t0 + i * 1000);
      const check = await checkIdentifierSignInThrottle(
        "username",
        "TL-234567",
        t0 + i * 1000 + 500,
      );
      expect(check.allowed).toBe(true);
      expect(check.failedCount).toBe(i);
    }

    // 5th failure triggers 5s progressive delay
    await recordFailedSignInAttempt("username", "tl-234567", t0 + 5_000);

    const blocked = await checkIdentifierSignInThrottle("username", "TL-234567", t0 + 7_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(3);

    // Another learner on the same school IP is completely unaffected
    const otherLearner = await checkIdentifierSignInThrottle("username", "TL-999999", t0 + 7_000);
    expect(otherLearner.allowed).toBe(true);
    expect(otherLearner.failedCount).toBe(0);

    // After 5s delay elapses, attempt is allowed again
    const allowedAfterCooldown = await checkIdentifierSignInThrottle(
      "username",
      "TL-234567",
      t0 + 10_000,
    );
    expect(allowedAfterCooldown.allowed).toBe(true);

    // Successful sign-in clears the failed-attempt counter
    await clearFailedSignInAttempts("username", "TL-234567");
    const afterSuccess = await checkIdentifierSignInThrottle("username", "TL-234567", t0 + 11_000);
    expect(afterSuccess.allowed).toBe(true);
    expect(afterSuccess.failedCount).toBe(0);
  });
});

