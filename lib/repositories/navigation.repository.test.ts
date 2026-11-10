import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPayload } from "payload";
import { getNavigation } from "@/lib/repositories/navigation.repository";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@/payload.config", () => ({ default: {} }));

describe("navigation repository", () => {
  beforeEach(() => {
    vi.mocked(getPayload).mockReset();
  });

  it("returns parsed navigation data when global exists", async () => {
    vi.mocked(getPayload).mockResolvedValue({
      findGlobal: vi.fn().mockResolvedValue({
        headerItems: [{ label: "About", url: "/about" }],
        cta: { label: "Join Us", url: "/join" },
        footerLinks: [{ label: "Privacy", url: "/privacy" }],
      }),
    } as never);

    const result = await getNavigation();
    expect(result.headerItems).toEqual([{ label: "About", url: "/about" }]);
    expect(result.cta).toEqual({ label: "Join Us", url: "/join" });
    expect(result.footerLinks).toEqual([{ label: "Privacy", url: "/privacy" }]);
  });

  it("returns static default navigation when database fails (never throws)", async () => {
    vi.mocked(getPayload).mockResolvedValue({
      findGlobal: vi.fn().mockRejectedValue(new Error("db failure")),
    } as never);

    // Navigation is layout infrastructure — it must never break the page render.
    const result = await getNavigation();
    expect(result.headerItems.length).toBeGreaterThan(0);
    expect(result.cta.url).toBeTruthy();
    expect(result.footerLinks.length).toBeGreaterThan(0);
  });

  it("falls back to default CTA values when CMS cta is empty", async () => {
    vi.mocked(getPayload).mockResolvedValue({
      findGlobal: vi.fn().mockResolvedValue({
        headerItems: [],
        cta: null,
        footerLinks: [],
      }),
    } as never);

    const result = await getNavigation();
    expect(result.cta.label).toBe("Get involved");
    expect(result.cta.url).toBe("/get-involved");
  });
});
