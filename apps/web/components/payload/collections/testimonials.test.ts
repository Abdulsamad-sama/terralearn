import { describe, expect, it } from "vitest";
import { assertTestimonialConsent } from "@/components/payload/collections/testimonials";

describe("testimonial publishing consent", () => {
  it("rejects publishing without confirmed adult consent", () => {
    expect(() => assertTestimonialConsent("published", false)).toThrow(
      "Confirm adult testimonial consent before publishing.",
    );
    expect(() => assertTestimonialConsent("published", undefined)).toThrow();
  });

  it("allows publishing only after consent is confirmed", () => {
    expect(() => assertTestimonialConsent("published", true)).not.toThrow();
  });

  it("allows an unconfirmed testimonial to remain a draft", () => {
    expect(() => assertTestimonialConsent("draft", false)).not.toThrow();
  });
});
