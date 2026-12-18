import { beforeEach, describe, expect, it, vi } from "vitest";
import { getPayload } from "payload";
import { DEFAULT_FOOTER, getFooter, mapFooterGlobal } from "@/lib/repositories/footer.repository";
import { validateFooterLink } from "@/components/payload/globals/footer";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@/payload.config", () => ({ default: {} }));

type FooterDoc = Parameters<typeof mapFooterGlobal>[0];
const doc = (over: Partial<FooterDoc>): FooterDoc => ({ id: 1, globalType: "footer", ...over }) as FooterDoc;

describe("footer repository", () => {
  beforeEach(() => vi.mocked(getPayload).mockReset());

  it("shows exactly what is saved, including empty lists", () => {
    const result = mapFooterGlobal(doc({ tagline: "", columns: [], legalLinks: [] }));
    expect(result.tagline).toBe("");
    expect(result.columns).toEqual([]);
    expect(result.legalLinks).toEqual([]);
  });

  it("maps saved columns, drops empty ones and keeps at most four", () => {
    const col = (heading: string) => ({ heading, links: [{ label: heading, url: "/x" }] });
    const result = mapFooterGlobal(
      doc({ columns: [col("A"), { heading: "Empty", links: [] }, col("B"), col("C"), col("D"), col("E")] }),
    );
    expect(result.columns.map((c) => c.heading)).toEqual(["A", "B", "C"]);
  });

  it("fills in the copyright line when it is left empty", () => {
    expect(mapFooterGlobal(doc({ copyrightText: " " })).copyrightText).toBe(DEFAULT_FOOTER.copyrightText);
  });

  it("falls back to the default footer when the CMS cannot be reached", async () => {
    vi.mocked(getPayload).mockResolvedValue({
      findGlobal: vi.fn().mockRejectedValue(new Error("db failure")),
    } as never);
    expect(await getFooter()).toEqual(DEFAULT_FOOTER);
  });
});

describe("footer link check", () => {
  const check = (value: string) => validateFooterLink(value, {} as never);

  it.each(["/about", "/#faqs", "#faqs", "https://instagram.com/x", "mailto:hello@example.com"])("accepts %s", (url) => {
    expect(check(url)).toBe(true);
  });

  it.each(["about", "http://example.com", "www.example.com", ""])("rejects %s with a helpful message", (url) => {
    expect(check(url)).toEqual(expect.any(String));
  });
});
