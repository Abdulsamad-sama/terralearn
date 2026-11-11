/**
 * lib/rate-limit.ts
 *
 * RateLimiter interface + in-memory implementation.
 * Production note (see docs/blockers.md): the in-memory store is per-process.
 * Replace with a shared store (e.g. Redis via Upstash) for multi-instance deploys.
 */

export interface RateLimiter {
  /** Returns true if the key is under its limit, false if rate-limited. */
  check(key: string, limit: number, windowMs: number): boolean;
}

class InMemoryRateLimiter implements RateLimiter {
  private readonly store = new Map<string, { count: number; resetTime: number }>();

  check(key: string, limit: number, windowMs: number): boolean {
    const now = Date.now();
    this.evictExpired(now);

    const record = this.store.get(key);
    if (!record || now > record.resetTime) {
      this.store.set(key, { count: 1, resetTime: now + windowMs });
      return true;
    }
    if (record.count >= limit) return false;
    record.count += 1;
    return true;
  }

  private evictExpired(now: number): void {
    if (this.store.size < 10_000) return;
    for (const [key, value] of this.store.entries()) {
      if (now > value.resetTime) this.store.delete(key);
    }
    if (this.store.size > 10_000) this.store.clear();
  }
}

const defaultLimiter: RateLimiter = new InMemoryRateLimiter();

/**
 * Extracts the first (most-trusted) IP from x-forwarded-for.
 * Falls back to the provided raw value or "127.0.0.1".
 */
export function extractClientIp(forwardedFor: string | null): string {
  if (!forwardedFor) return "127.0.0.1";
  return forwardedFor.split(",")[0]?.trim() ?? "127.0.0.1";
}

/**
 * Checks whether the given IP is within its rate-limit window.
 * Uses the module-level in-memory limiter.
 */
export function checkRateLimit(ip: string, limit = 5, windowMs = 60_000): boolean {
  return defaultLimiter.check(ip, limit, windowMs);
}
