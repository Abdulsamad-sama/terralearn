import { describe, expect, it } from "vitest";
import { simpleWaitlistSchema } from "@/lib/validations/conversion";

describe("simpleWaitlistSchema", () => {
  it("accepts an email from the Pricing page and tidies it", () => {
    expect(simpleWaitlistSchema.parse({ email: "  Ada@Example.com ", source: "pricing" })).toEqual({ email: "ada@example.com", source: "pricing" });
  });

  it("still accepts an email with no source", () => {
    expect(simpleWaitlistSchema.parse({ email: "ada@example.com" })).toEqual({ email: "ada@example.com" });
  });

  it("refuses unknown sources and bad emails", () => {
    expect(simpleWaitlistSchema.safeParse({ email: "ada@example.com", source: "anything" }).success).toBe(false);
    expect(simpleWaitlistSchema.safeParse({ email: "not-an-email" }).success).toBe(false);
  });
});
