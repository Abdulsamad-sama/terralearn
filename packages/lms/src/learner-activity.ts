import { z } from "zod";
import { prisma } from "@terralearn/db";
import { can, type LmsActor } from "@terralearn/auth";
import { WATCHED_PERCENT, challengeKey, isAvatarCharacter, lagosDay, type AvatarCharacter } from "./learner-journey";

/**
 * What a child does on their home: watching episodes, saving favourites,
 * ticking off the Challenge of the week and choosing their picture.
 * Only the child (a LEARNER) can change these.
 */

async function ownLearnerProfileId(actor: LmsActor): Promise<string> {
  if (actor.role !== "LEARNER") throw new Error("Forbidden: only a learner can do this.");
  const profile = await prisma.learnerProfile.findUnique({ where: { userId: actor.id }, select: { id: true } });
  if (!profile) throw new Error("Learner profile not found.");
  return profile.id;
}

const progressSchema = z.object({
  episodeId: z.number().int().positive(),
  subjectSlug: z.string().trim().min(1).max(120),
  percent: z.number().min(0).max(100),
});

/**
 * Saves how far the child has watched an episode (never going backwards),
 * marks it watched at 90%, and counts today as a learning day.
 */
export async function recordEpisodeProgress(actor: LmsActor, input: z.input<typeof progressSchema>, now = new Date()) {
  const { episodeId, subjectSlug, percent } = progressSchema.parse(input);
  const learnerProfileId = await ownLearnerProfileId(actor);
  const rounded = Math.round(percent);
  const existing = await prisma.episodeProgress.findUnique({
    where: { learnerProfileId_episodeId: { learnerProfileId, episodeId } },
    select: { percent: true, completedAt: true },
  });
  const best = Math.max(existing?.percent ?? 0, rounded);
  const completedAt = existing?.completedAt ?? (best >= WATCHED_PERCENT ? now : null);
  await prisma.$transaction([
    prisma.episodeProgress.upsert({
      where: { learnerProfileId_episodeId: { learnerProfileId, episodeId } },
      create: { learnerProfileId, episodeId, subjectSlug, percent: best, completedAt, lastWatchedAt: now },
      update: { subjectSlug, percent: best, completedAt, lastWatchedAt: now },
    }),
    prisma.learningDay.upsert({
      where: { learnerProfileId_day: { learnerProfileId, day: new Date(`${lagosDay(now)}T00:00:00Z`) } },
      create: { learnerProfileId, day: new Date(`${lagosDay(now)}T00:00:00Z`) },
      update: {},
    }),
  ]);
  return { percent: best, watched: completedAt !== null };
}

/** Saves or unsaves an episode; returns whether it is now a favourite. */
export async function toggleFavouriteEpisode(actor: LmsActor, episodeId: number): Promise<boolean> {
  const id = z.number().int().positive().parse(episodeId);
  const learnerProfileId = await ownLearnerProfileId(actor);
  const key = { learnerProfileId_episodeId: { learnerProfileId, episodeId: id } };
  const removed = await prisma.favouriteEpisode.deleteMany({ where: { learnerProfileId, episodeId: id } });
  if (removed.count > 0) return false;
  await prisma.favouriteEpisode.upsert({ where: key, create: { learnerProfileId, episodeId: id }, update: {} });
  return true;
}

/** Ticks off the current Challenge of the week (keyed by its words). */
export async function markChallengeDone(actor: LmsActor, prompt: string): Promise<void> {
  const words = z.string().trim().min(1).max(400).parse(prompt);
  const learnerProfileId = await ownLearnerProfileId(actor);
  const key = challengeKey(words);
  await prisma.challengeDone.upsert({
    where: { learnerProfileId_challengeKey: { learnerProfileId, challengeKey: key } },
    create: { learnerProfileId, challengeKey: key },
    update: {},
  });
}

export interface LearnerActivity {
  learnerProfileId: string;
  classLevel: string | null;
  progress: { episodeId: number; subjectSlug: string; percent: number; watched: boolean; lastWatchedAt: Date }[];
  favouriteEpisodeIds: number[];
  learningDays: string[];
  challengeKeys: string[];
  avatar: { character: AvatarCharacter | null; hasPhoto: boolean; updatedAt: Date | null };
}

/** Everything the child's Home and My Progress pages need about them. */
export async function getLearnerActivity(actor: LmsActor): Promise<LearnerActivity> {
  const learnerProfileId = await ownLearnerProfileId(actor);
  const profile = await prisma.learnerProfile.findUniqueOrThrow({
    where: { id: learnerProfileId },
    select: {
      classLevel: true,
      episodeProgress: { orderBy: { lastWatchedAt: "desc" }, select: { episodeId: true, subjectSlug: true, percent: true, completedAt: true, lastWatchedAt: true } },
      favouriteEpisodes: { orderBy: { createdAt: "desc" }, select: { episodeId: true } },
      learningDays: { orderBy: { day: "desc" }, take: 400, select: { day: true } },
      challengesDone: { select: { challengeKey: true } },
      avatar: { select: { character: true, photoType: true, updatedAt: true } },
    },
  });
  return {
    learnerProfileId,
    classLevel: profile.classLevel,
    progress: profile.episodeProgress.map((p) => ({
      episodeId: p.episodeId,
      subjectSlug: p.subjectSlug,
      percent: p.percent,
      watched: p.completedAt !== null,
      lastWatchedAt: p.lastWatchedAt,
    })),
    favouriteEpisodeIds: profile.favouriteEpisodes.map((f) => f.episodeId),
    learningDays: profile.learningDays.map((d) => d.day.toISOString().slice(0, 10)),
    challengeKeys: profile.challengesDone.map((c) => c.challengeKey),
    avatar: {
      character: isAvatarCharacter(profile.avatar?.character) ? profile.avatar.character : null,
      hasPhoto: Boolean(profile.avatar?.photoType),
      updatedAt: profile.avatar?.updatedAt ?? null,
    },
  };
}

/** Picks one of the TerraLearn characters (and forgets any uploaded photo). */
export async function setAvatarCharacter(actor: LmsActor, character: string): Promise<void> {
  if (!isAvatarCharacter(character)) throw new Error("Choose one of the TerraLearn characters.");
  const learnerProfileId = await ownLearnerProfileId(actor);
  await prisma.learnerAvatar.upsert({
    where: { learnerProfileId },
    create: { learnerProfileId, character },
    update: { character, photo: null, photoType: null },
  });
}

export const MAX_AVATAR_BYTES = 400 * 1024;

/** The image type from the file's first bytes, or null if it isn't a JPEG, PNG or WebP. */
export function sniffImageType(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  const at = (i: number) => bytes[i] ?? -1;
  if (at(0) === 0xff && at(1) === 0xd8 && at(2) === 0xff) return "image/jpeg";
  if (at(0) === 0x89 && at(1) === 0x50 && at(2) === 0x4e && at(3) === 0x47) return "image/png";
  const text = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") return "image/webp";
  return null;
}

/** Saves the child's own photo or drawing (already shrunk in the browser). */
export async function setAvatarPhoto(actor: LmsActor, bytes: Uint8Array): Promise<void> {
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_AVATAR_BYTES) throw new Error("That picture is too big. Try a smaller one.");
  const photoType = sniffImageType(bytes);
  if (!photoType) throw new Error("Use a JPEG, PNG or WebP picture.");
  const learnerProfileId = await ownLearnerProfileId(actor);
  const photo = Buffer.from(bytes);
  await prisma.learnerAvatar.upsert({
    where: { learnerProfileId },
    create: { learnerProfileId, photo, photoType },
    update: { photo, photoType, character: null },
  });
}

/**
 * A child's uploaded photo, for someone allowed to see that child (the child,
 * their approved parents, their teachers and school admins), or null.
 */
export async function getAvatarPhoto(viewer: LmsActor, learnerProfileId: string): Promise<{ bytes: Uint8Array; type: string } | null> {
  const profile = await prisma.learnerProfile.findUnique({
    where: { id: learnerProfileId },
    select: { userId: true, avatar: { select: { photo: true, photoType: true } } },
  });
  if (!profile) return null;
  const allowed =
    (viewer.role === "LEARNER" && viewer.id === profile.userId) ||
    can(viewer, "read", { type: "learner", learnerProfileId, userId: profile.userId });
  if (!allowed || !profile.avatar?.photo || !profile.avatar.photoType) return null;
  return { bytes: new Uint8Array(profile.avatar.photo), type: profile.avatar.photoType };
}
