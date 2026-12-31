import { describe, expect, it, vi } from "vitest";
import { getPayload } from "payload";
import { DEFAULT_BOOK_A_DEMO } from "@/components/pages/book-a-demo/book-a-demo-content";
import { DEFAULT_PARTNER } from "@/components/pages/partner-with-us/partner-with-us-content";
import { editorValueFromText, plainText } from "@/components/pages/site-wide/styled-text-data";
import { ContentUnavailableError } from "@/lib/errors";
import { getDemoPageContent, mapDemoPage, mapPartnerPage } from "@/lib/repositories/enquiry-pages.repository";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@/payload.config", () => ({ default: {} }));

type DemoDoc = Parameters<typeof mapDemoPage>[0];
type PartnerDoc = Parameters<typeof mapPartnerPage>[0];
const w = editorValueFromText;
const base = { id: 1, updatedAt: "2026-12-31T00:00:00.000Z", title: w("New title"), intro: w("New line") };

describe("mapDemoPage", () => {
  it("shows the approved wording until the screen is first saved", () => {
    expect(mapDemoPage({ ...base, updatedAt: null } as DemoDoc)).toBe(DEFAULT_BOOK_A_DEMO);
    expect(mapPartnerPage({ ...base, updatedAt: null } as PartnerDoc)).toBe(DEFAULT_PARTNER);
  });

  it("shows saved words, tidies the choices and never leaves a label blank", () => {
    const page = mapDemoPage({
      ...base,
      form: {
        who: [{ label: " A club ", nameBox: "optional" }, { label: "A club", nameBox: "optional" }, { label: " ", nameBox: "hidden" }],
        learners: [],
        nameLabel: "  ",
        messagePlaceholder: "",
      },
      whatsApp: { number: " +100 000 000 00 ", label: "Chat", message: null },
    } as DemoDoc);
    expect(plainText(page.title)).toBe("New title");
    expect(page.form.who).toEqual([{ label: "A club", nameBox: "optional" }]);
    expect(page.form.learners).toEqual([]);
    expect(page.form.nameLabel).toBe("Your name");
    expect(page.form.messagePlaceholder).toBe("");
    expect(page.whatsApp).toEqual({ number: "+100 000 000 00", label: "Chat", message: "" });
  });

  it("keeps which Partner with Us choices need no organisation", () => {
    const page = mapPartnerPage({
      ...base,
      form: { interests: [{ label: "A question ", organisationOptional: true }, { label: "Working together" }] },
    } as PartnerDoc);
    expect(page.form.interests).toEqual([{ label: "A question", nameBox: "optional" }, { label: "Working together", nameBox: "required" }]);
  });

  it("throws, rather than hiding it, when the CMS can't be read", async () => {
    vi.mocked(getPayload).mockRejectedValueOnce(new Error("db down"));
    await expect(getDemoPageContent()).rejects.toBeInstanceOf(ContentUnavailableError);
  });
});
