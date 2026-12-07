import { describe, expect, it } from "vitest";
import {
  generateLearnerCode,
  generateParentInviteCode,
  generateTempPassword,
  generateUniqueLearnerCode,
  hashInviteCode,
  LEARNER_CODE_ALPHABET,
  learnerPlaceholderEmail,
} from "../generators";

describe("generators", () => {
  it("generates learner codes matching TL-XXXXXX without ambiguous characters O/0/I/1", () => {
    for (let i = 0; i < 50; i += 1) {
      const code = generateLearnerCode();
      expect(code).toMatch(/^TL-[A-HJ-NP-Z2-9]{6}$/);
      expect(code).not.toMatch(/[O0I1]/);
      for (const ch of code.slice(3)) {
        expect(LEARNER_CODE_ALPHABET).toContain(ch);
      }
    }
  });

  it("retries learner code generation on collision", async () => {
    let attempts = 0;
    const code = await generateUniqueLearnerCode(async () => {
      attempts += 1;
      return attempts < 3;
    });
    expect(attempts).toBe(3);
    expect(code).toMatch(/^TL-[A-HJ-NP-Z2-9]{6}$/);
  });

  it("throws when learner code collisions exceed maxAttempts", async () => {
    await expect(generateUniqueLearnerCode(async () => true, 3)).rejects.toThrow(
      "Could not generate a unique learner code",
    );
  });

  it("formats non-routable placeholder emails for learners", () => {
    expect(learnerPlaceholderEmail("TL-ABC234")).toBe("tl-abc234@learners.invalid");
  });

  it("generates crypto-random temp passwords with lowercase, uppercase, and digits", () => {
    for (let i = 0; i < 20; i += 1) {
      const pw = generateTempPassword(12);
      expect(pw).toHaveLength(12);
      expect(pw).toMatch(/[a-z]/);
      expect(pw).toMatch(/[A-Z]/);
      expect(pw).toMatch(/[0-9]/);
    }
    expect(() => generateTempPassword(6)).toThrow();
  });

  it("hashes parent invite codes deterministically with SHA-256", () => {
    const code = generateParentInviteCode();
    expect(code.length).toBeGreaterThanOrEqual(10);
    const hash1 = hashInviteCode(code);
    const hash2 = hashInviteCode(` ${code} `);
    expect(hash1).toBe(hash2);
    expect(hash1).toHaveLength(64);
    expect(hash1).not.toBe(code);
  });
});

