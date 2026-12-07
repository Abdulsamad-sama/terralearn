import { prisma } from "@terralearn/db";

export interface RateLimitConfig {
  windowSeconds: number;
  max: number;
}

export class RateLimitExceededError extends Error {
  constructor(message = "Too many requests. Please try again later.") {
    super(message);
    this.name = "RateLimitExceededError";
  }
}

/**
 * Serverless-safe database-backed sliding-window rate limiter using `lms.rateLimit`.
 */
export async function checkLmsRateLimit(
  key: string,
  config: RateLimitConfig,
  nowMs: number = Date.now(),
): Promise<{ allowed: boolean; remaining: number }> {
  const windowMs = config.windowSeconds * 1000;

  return prisma.$transaction(async (tx) => {
    const existing = await tx.rateLimit.findUnique({ where: { key } });

    if (!existing || nowMs - Number(existing.lastRequest) >= windowMs) {
      await tx.rateLimit.upsert({
        where: { key },
        create: { key, count: 1, lastRequest: BigInt(nowMs) },
        update: { count: 1, lastRequest: BigInt(nowMs) },
      });
      return { allowed: true, remaining: Math.max(0, config.max - 1) };
    }

    if (existing.count >= config.max) {
      return { allowed: false, remaining: 0 };
    }

    const updated = await tx.rateLimit.update({
      where: { key },
      data: { count: existing.count + 1, lastRequest: BigInt(nowMs) },
    });

    return {
      allowed: true,
      remaining: Math.max(0, config.max - updated.count),
    };
  });
}

