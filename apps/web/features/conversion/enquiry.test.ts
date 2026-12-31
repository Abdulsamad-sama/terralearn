import { beforeEach, describe, expect, it, vi } from "vitest";
import { createEnquiry, enquiryMessage } from "@/features/conversion/service";
import { enquirySchema } from "@/features/conversion/schemas";

const create = vi.hoisted(() => vi.fn());
vi.mock("payload", () => ({ getPayload: async () => ({ create }) }));
vi.mock("@/payload.config", () => ({ default: {} }));
vi.mock("@/lib/email/preferences", () => ({ getEmailPreference: vi.fn(), recordOptIn: vi.fn() }));

const demo = {
  kind: "demo", who: "A family", name: "Ada", email: " Ada@Example.com ", organisation: "", learners: "1–50", interests: [], message: "",
};

describe("Book a Demo and Partner with Us messages", () => {
  beforeEach(() => create.mockReset());

  it("are saved to Inquiries with the answers readable", async () => {
    await createEnquiry(enquirySchema.parse(demo));
    expect(create.mock.calls[0]?.[0]).toMatchObject({
      collection: "inquiries",
      data: { email: "ada@example.com", organization: "A family", category: "Book a demo", message: "Who it's for: A family\nLearners: 1–50" },
    });
    const partner = enquirySchema.parse({ ...demo, kind: "partner", who: "NGO", learners: "", interests: ["Creating stories", "Others"], message: "We run a reading club." });
    expect(enquiryMessage(partner)).toBe("Type of organisation: NGO\nInterested in: Creating stories, Others\n\nWe run a reading club.");
  });

  it("are checked on the server", () => {
    for (const bad of [{ kind: "other" }, { name: "" }, { email: "nope" }, { message: "x".repeat(5001) }, { kind: "partner", message: "short" }]) {
      expect(enquirySchema.safeParse({ ...demo, ...bad }).success).toBe(false);
    }
  });
});
