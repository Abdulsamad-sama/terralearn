import { describe, expect, it } from "vitest";
import { challengeKey, earnedBadges, isAvatarCharacter, lagosDay, learningStreak } from "../learner-journey";
import { sniffImageType } from "../learner-activity";

describe("lagosDay", () => {
  it("uses Nigerian time, an hour ahead of UTC", () => {
    expect(lagosDay(new Date("2026-12-31T22:59:00Z"))).toBe("2026-12-31");
    expect(lagosDay(new Date("2026-12-31T23:30:00Z"))).toBe("2027-01-01");
  });
});

describe("learningStreak", () => {
  it("counts days in a row ending today", () => {
    expect(learningStreak(["2026-12-29", "2026-12-30", "2026-12-31"], "2026-12-31")).toEqual({ current: 3, best: 3 });
  });
  it("keeps the streak until a whole day is missed", () => {
    expect(learningStreak(["2026-12-29", "2026-12-30"], "2026-12-31").current).toBe(2);
    expect(learningStreak(["2026-12-29", "2026-12-30"], "2027-01-01").current).toBe(0);
  });
  it("remembers the longest run and ignores repeats and order", () => {
    const days = ["2026-12-31", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-02"];
    expect(learningStreak(days, "2026-12-31")).toEqual({ current: 1, best: 4 });
  });
  it("is zero with no days", () => {
    expect(learningStreak([], "2026-12-31")).toEqual({ current: 0, best: 0 });
  });
});

describe("earnedBadges", () => {
  const none = { watchedEpisodeIds: [], bestStreak: 0, challengesDone: 0, subjectEpisodeIds: [[1, 2]] };
  it("earns nothing at the start", () => {
    expect(earnedBadges(none)).toEqual([]);
  });
  it("earns story, streak, subject and challenge badges", () => {
    expect(earnedBadges({ ...none, watchedEpisodeIds: [1, 2, 3], bestStreak: 3, challengesDone: 1 })).toEqual([
      "first-story",
      "story-explorer",
      "on-a-roll",
      "subject-finisher",
      "challenge-champ",
    ]);
  });
  it("doesn't count an empty subject as finished", () => {
    expect(earnedBadges({ ...none, subjectEpisodeIds: [[]] })).toEqual([]);
  });
});

describe("challengeKey", () => {
  it("is the same for the same words and changes with new words", () => {
    expect(challengeKey("Plant a seed.")).toBe(challengeKey("  plant a seed. "));
    expect(challengeKey("Plant a seed.")).not.toBe(challengeKey("Plant two seeds."));
  });
});

describe("pictures", () => {
  it("knows the characters", () => {
    expect(isAvatarCharacter("ayo")).toBe(true);
    expect(isAvatarCharacter("mickey")).toBe(false);
  });
  it("recognises JPEG, PNG and WebP by their first bytes", () => {
    expect(sniffImageType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(sniffImageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d]))).toBe("image/png");
    expect(sniffImageType(new TextEncoder().encode("RIFF1234WEBPVP8 "))).toBe("image/webp");
    expect(sniffImageType(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
  });
});
