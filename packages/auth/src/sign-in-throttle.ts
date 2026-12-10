import { prisma } from "@terralearn/db";

export const MIN_SIGN_IN_IP_RATE_LIMIT_MAX = 120;
export const SIGN_IN_FAILURE_THRESHOLD = 5;
export const SIGN_IN_FAILURE_WINDOW_MS = 15 * 60 * 1000;
export const MAX_PROGRESSIVE_DELAY_SECONDS = 60;

export type SignInIdentifierType = "email" | "username";

/**
 * Parses SIGN_IN_IP_RATE_LIMIT_MAX from env, guaranteeing at least 120 req/min
 * so classrooms sharing a single school IP are not throttled together.
 */
export function getSignInIpRateLimitMax(
  rawValue: string | undefined = process.env.SIGN_IN_IP_RATE_LIMIT_MAX,
): number {
  if (!rawValue) return MIN_SIGN_IN_IP_RATE_LIMIT_MAX;
  const parsed = Number.parseInt(rawValue.trim(), 10);
  if (!Number.isFinite(parsed) || parsed < MIN_SIGN_IN_IP_RATE_LIMIT_MAX) {
    return MIN_SIGN_IN_IP_RATE_LIMIT_MAX;
  }
  return parsed;
}

/**
 * Computes a short progressive cooldown in seconds once an identifier
 * reaches 5 failed attempts (5s, 10s, 20s, 40s, capped at 60s).
 */
export function computeProgressiveDelaySeconds(failedCount: number): number {
  if (failedCount < SIGN_IN_FAILURE_THRESHOLD) {
    return 0;
  }
  const exponent = failedCount - SIGN_IN_FAILURE_THRESHOLD;
  return Math.min(MAX_PROGRESSIVE_DELAY_SECONDS, 5 * 2 ** exponent);
}

function buildThrottleKey(type: SignInIdentifierType, identifier: string): string {
  return `sign-in-fail:${type}:${identifier.trim().toLowerCase()}`;
}

export async function checkIdentifierSignInThrottle(
  type: SignInIdentifierType,
  identifier: string,
  nowMs: number = Date.now(),
): Promise<{ allowed: boolean; retryAfterSeconds: number; failedCount: number }> {
  const normalized = identifier.trim().toLowerCase();
  if (!normalized) {
    return { allowed: true, retryAfterSeconds: 0, failedCount: 0 };
  }

  const key = buildThrottleKey(type, normalized);
  const existing = await prisma.rateLimit.findUnique({ where: { key } });
  if (!existing) {
    return { allowed: true, retryAfterSeconds: 0, failedCount: 0 };
  }

  const lastMs = Number(existing.lastRequest);
  if (nowMs - lastMs >= SIGN_IN_FAILURE_WINDOW_MS) {
    return { allowed: true, retryAfterSeconds: 0, failedCount: 0 };
  }

  const delaySeconds = computeProgressiveDelaySeconds(existing.count);
  if (delaySeconds <= 0) {
    return { allowed: true, retryAfterSeconds: 0, failedCount: existing.count };
  }

  const unlockAtMs = lastMs + delaySeconds * 1000;
  if (nowMs < unlockAtMs) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((unlockAtMs - nowMs) / 1000)),
      failedCount: existing.count,
    };
  }

  return { allowed: true, retryAfterSeconds: 0, failedCount: existing.count };
}

export async function recordFailedSignInAttempt(
  type: SignInIdentifierType,
  identifier: string,
  nowMs: number = Date.now(),
): Promise<number> {
  const normalized = identifier.trim().toLowerCase();
  if (!normalized) return 0;

  const key = buildThrottleKey(type, normalized);

  return prisma.$transaction(async (tx) => {
    const existing = await tx.rateLimit.findUnique({ where: { key } });
    if (!existing || nowMs - Number(existing.lastRequest) >= SIGN_IN_FAILURE_WINDOW_MS) {
      await tx.rateLimit.upsert({
        where: { key },
        create: { key, count: 1, lastRequest: BigInt(nowMs) },
        update: { count: 1, lastRequest: BigInt(nowMs) },
      });
      return 1;
    }

    const updated = await tx.rateLimit.update({
      where: { key },
      data: { count: existing.count + 1, lastRequest: BigInt(nowMs) },
    });
    return updated.count;
  });
}

export async function clearFailedSignInAttempts(
  type: SignInIdentifierType,
  identifier: string,
): Promise<void> {
  const normalized = identifier.trim().toLowerCase();
  if (!normalized) return;

  const key = buildThrottleKey(type, normalized);
  await prisma.rateLimit.deleteMany({ where: { key } });
}

