import { describe, expect, it } from "vitest";
import { checkRateLimit, extractClientIp } from "./rate-limit";

describe("rate-limit", () => {
  it("extracts the first IP from x-forwarded-for header", () => {
    expect(extractClientIp("203.0.113.195, 70.41.3.18, 150.172.238.178")).toBe("203.0.113.195");
    expect(extractClientIp("198.51.100.1")).toBe("198.51.100.1");
    expect(extractClientIp("   192.0.2.1  , 10.0.0.1")).toBe("192.0.2.1");
    expect(extractClientIp(null)).toBe("127.0.0.1");
    expect(extractClientIp("")).toBe("127.0.0.1");
  });

  it("limits requests when threshold is reached", () => {
    const ip = `test-ip-${Date.now()}`;
    expect(checkRateLimit(ip, 2, 60_000)).toBe(true);
    expect(checkRateLimit(ip, 2, 60_000)).toBe(true);
    expect(checkRateLimit(ip, 2, 60_000)).toBe(false);
  });
});

