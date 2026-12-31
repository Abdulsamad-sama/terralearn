/**
 * Pure calculations for a child's home: which day it is in Nigeria, days in
 * a row, and badges. No database here, so it is easy to test.
 */

/** The TerraLearn characters a child can pick as their picture. */
export const AVATAR_CHARACTERS = ["ayo", "taiwo", "keny", "nini", "damy"] as const;
export type AvatarCharacter = (typeof AVATAR_CHARACTERS)[number];
export const isAvatarCharacter = (value: unknown): value is AvatarCharacter =>
  typeof value === "string" && (AVATAR_CHARACTERS as readonly string[]).includes(value);

/** An episode counts as watched from this far through. */
export const WATCHED_PERCENT = 90;

/** "YYYY-MM-DD" for the given moment in Nigerian time (Africa/Lagos, UTC+1, no daylight saving). */
export function lagosDay(now: Date): string {
  return new Date(now.getTime() + 60 * 60 * 1000).toISOString().slice(0, 10);
}

const dayNumber = (day: string) => Math.round(Date.parse(`${day}T00:00:00Z`) / 86_400_000);

/**
 * Days in a row, ending today or yesterday (a streak isn't lost until a
 * whole day goes by), and the longest run ever.
 */
export function learningStreak(days: readonly string[], today: string): { current: number; best: number } {
  const numbers = Array.from(new Set(days.map(dayNumber))).sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  let previous = Number.NaN;
  for (const n of numbers) {
    run = n === previous + 1 ? run + 1 : 1;
    best = Math.max(best, run);
    previous = n;
  }
  const last = numbers.at(-1);
  const t = dayNumber(today);
  const current = last !== undefined && t - last <= 1 ? run : 0;
  return { current, best };
}

export const BADGES = [
  { id: "first-story", name: "First story", goal: "Watch your first story" },
  { id: "story-explorer", name: "Story explorer", goal: "Watch 3 stories" },
  { id: "super-watcher", name: "Super watcher", goal: "Watch 10 stories" },
  { id: "on-a-roll", name: "On a roll", goal: "Learn 3 days in a row" },
  { id: "week-of-learning", name: "Week of learning", goal: "Learn 7 days in a row" },
  { id: "subject-finisher", name: "Subject finisher", goal: "Watch every story in a subject" },
  { id: "challenge-champ", name: "Challenge champ", goal: "Do a Challenge of the week" },
] as const;
export type BadgeId = (typeof BADGES)[number]["id"];

export interface BadgeInput {
  watchedEpisodeIds: readonly number[];
  bestStreak: number;
  challengesDone: number;
  /** Each subject's episode ids, to see whether one is finished. */
  subjectEpisodeIds: readonly (readonly number[])[];
}

/** The badges earned, in the order BADGES lists them. */
export function earnedBadges(input: BadgeInput): BadgeId[] {
  const watched = new Set(input.watchedEpisodeIds);
  const finishedSubject = input.subjectEpisodeIds.some((ids) => ids.length > 0 && ids.every((id) => watched.has(id)));
  const rules: Record<BadgeId, boolean> = {
    "first-story": watched.size >= 1,
    "story-explorer": watched.size >= 3,
    "super-watcher": watched.size >= 10,
    "on-a-roll": input.bestStreak >= 3,
    "week-of-learning": input.bestStreak >= 7,
    "subject-finisher": finishedSubject,
    "challenge-champ": input.challengesDone >= 1,
  };
  return BADGES.filter((badge) => rules[badge.id]).map((badge) => badge.id);
}

/** A short key for a challenge's words, so a new challenge can be ticked off again. */
export function challengeKey(prompt: string): string {
  let hash = 5381;
  for (const char of prompt.trim().toLowerCase()) hash = ((hash * 33) ^ char.charCodeAt(0)) >>> 0;
  return `c${hash.toString(36)}`;
}
