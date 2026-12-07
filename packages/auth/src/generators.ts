import { createHash, randomBytes, randomInt } from "node:crypto";

/**
 * Unambiguous uppercase alphanumeric alphabet excluding O, 0, I, 1.
 */
export const LEARNER_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const LEARNER_CODE_LENGTH = 6;
export const LEARNER_CODE_PREFIX = "TL-";

const PASSWORD_LOWER = "abcdefghjkmnpqrstuvwxyz";
const PASSWORD_UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const PASSWORD_DIGITS = "23456789";
const PASSWORD_ALL = `${PASSWORD_LOWER}${PASSWORD_UPPER}${PASSWORD_DIGITS}`;

/**
 * Generates a crypto-random learner code in the format `TL-XXXXXX`
 * using an unambiguous alphabet without O, 0, I, or 1.
 */
export function generateLearnerCode(): string {
  let suffix = "";
  for (let i = 0; i < LEARNER_CODE_LENGTH; i += 1) {
    suffix += LEARNER_CODE_ALPHABET[randomInt(0, LEARNER_CODE_ALPHABET.length)];
  }
  return `${LEARNER_CODE_PREFIX}${suffix}`;
}

/**
 * Generates a unique learner code, retrying on collision.
 */
export async function generateUniqueLearnerCode(
  exists: (code: string) => Promise<boolean>,
  maxAttempts = 10,
): Promise<string> {
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const candidate = generateLearnerCode();
    if (!(await exists(candidate))) {
      return candidate;
    }
  }
  throw new Error("Could not generate a unique learner code after maximum attempts.");
}

/**
 * Generates a non-routable placeholder email for school-created learners.
 * Learners never receive emails.
 */
export function learnerPlaceholderEmail(learnerCode: string): string {
  return `${learnerCode.trim().toLowerCase()}@learners.invalid`;
}

/**
 * Generates a crypto-random temporary password containing at least one
 * lowercase letter, one uppercase letter, and one digit.
 */
export function generateTempPassword(length = 12): string {
  if (length < 8) {
    throw new Error("Temporary password length must be at least 8 characters.");
  }

  const chars: string[] = [
    PASSWORD_LOWER[randomInt(0, PASSWORD_LOWER.length)]!,
    PASSWORD_UPPER[randomInt(0, PASSWORD_UPPER.length)]!,
    PASSWORD_DIGITS[randomInt(0, PASSWORD_DIGITS.length)]!,
  ];

  for (let i = chars.length; i < length; i += 1) {
    chars.push(PASSWORD_ALL[randomInt(0, PASSWORD_ALL.length)]!);
  }

  // Fisher-Yates shuffle using crypto.randomInt
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomInt(0, i + 1);
    const tmp = chars[i]!;
    chars[i] = chars[j]!;
    chars[j] = tmp;
  }

  return chars.join("");
}

/**
 * Generates a crypto-random single-use parent invite code.
 */
export function generateParentInviteCode(): string {
  return randomBytes(9).toString("base64url");
}

/**
 * Computes a deterministic SHA-256 hash of a parent invite code.
 * Only the hash is persisted in the database.
 */
export function hashInviteCode(code: string): string {
  return createHash("sha256").update(code.trim()).digest("hex");
}

