import { describe, expect, it, vi } from "vitest";
import { getPayload } from "payload";
import { getLearnerHomeContent, mapLearnerHomeGlobal } from "@/lib/repositories/learner-home.repository";
import { DEFAULT_LEARNER_HOME } from "@/components/pages/learner-home/learner-home-content";
import { ContentUnavailableError } from "@/lib/errors";
import type { LearnerHome } from "@/payload-types";

vi.mock("payload", () => ({ getPayload: vi.fn() }));
vi.mock("@/payload.config", () => ({ default: {} }));
vi.mock("@/lib/cms/revalidate", () => ({
  CACHE_TAGS: { global: (s: string) => s },
  withCache: (fn: () => unknown) => fn(),
}));

const saved = (doc: Partial<LearnerHome>): LearnerHome => ({ id: 1, updatedAt: "2026-12-31", ...doc });

describe("mapLearnerHomeGlobal", () => {
  it("uses the designed words until the screen is saved", () => {
    expect(mapLearnerHomeGlobal({ id: 1 })).toEqual(DEFAULT_LEARNER_HOME);
  });

  it("uses saved words and falls back for empty boxes", () => {
    const content = mapLearnerHomeGlobal(saved({ greeting: { line: " Let’s learn! " }, headings: { badges: "", journey: "My numbers" } }));
    expect(content.greeting.line).toBe("Let’s learn!");
    expect(content.headings.journey).toBe("My numbers");
    expect(content.headings.badges).toBe(DEFAULT_LEARNER_HOME.headings.badges);
  });

  it("shows the challenge only when ticked on and written", () => {
    expect(mapLearnerHomeGlobal(saved({ challenge: { show: true, prompt: "  " } })).challenge.show).toBe(false);
    expect(mapLearnerHomeGlobal(saved({ challenge: { show: false, prompt: "Plant a seed." } })).challenge.show).toBe(false);
    const on = mapLearnerHomeGlobal(saved({ challenge: { show: true, prompt: "Plant a seed.", buttonLabel: "Done!" } }));
    expect(on.challenge).toMatchObject({ show: true, prompt: "Plant a seed.", buttonLabel: "Done!", label: "Challenge of the week" });
  });
});

describe("getLearnerHomeContent", () => {
  it("turns a CMS failure into ContentUnavailableError", async () => {
    vi.mocked(getPayload).mockResolvedValue({ findGlobal: vi.fn().mockRejectedValue(new Error("db down")) } as never);
    await expect(getLearnerHomeContent()).rejects.toBeInstanceOf(ContentUnavailableError);
  });
});
