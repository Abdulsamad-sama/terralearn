import type { LearnerActivity } from "@terralearn/lms";
import { BADGES, challengeKey, earnedBadges, learningStreak, type BadgeId } from "@terralearn/lms/journey";
import type { FeedEpisode, FeedSubject, LearnerFeed } from "./feed";

/**
 * Puts the website's library and the child's activity together into what
 * the Home, Learning Library and My Progress pages show. Pure, so the
 * pages stay simple.
 */

export interface PlayableEpisode {
  id: number;
  title: string;
  picture: FeedEpisode["picture"];
  providerVideoId: string | null;
  sourceUrl: string | null;
  subjectSlug: string;
  subjectName: string;
  percent: number;
  watched: boolean;
  favourite: boolean;
}

export interface SubjectProgress {
  subject: FeedSubject;
  watched: number;
  total: number;
}

export interface LearnerView {
  continueWith: { episode: PlayableEpisode; mode: "resume" | "next" | "start"; watched: number; total: number } | null;
  recommended: PlayableEpisode[];
  favourites: PlayableEpisode[];
  recent: { episode: PlayableEpisode; lastWatchedAt: Date }[];
  subjects: SubjectProgress[];
  stats: { watched: number; streak: number; days: number; badges: number };
  badges: { id: BadgeId; name: string; goal: string; earned: boolean }[];
  challengeDone: boolean;
  episodesBySubject: Map<string, PlayableEpisode[]>;
}

/** "Primary 4" → "P4", "JSS 2" → "JSS2": the website's class codes. */
export function classCode(classLevel: string | null): string | null {
  const match = classLevel?.trim().match(/^(Primary|JSS)\s*(\d)$/i);
  if (!match) return null;
  return `${match[1]?.toLowerCase() === "primary" ? "P" : "JSS"}${match[2]}`;
}

export const episodeTitle = (episode: Pick<FeedEpisode, "number" | "title">) =>
  episode.number ? `${episode.number}: ${episode.title}` : episode.title;

export function buildLearnerView(feed: LearnerFeed, activity: LearnerActivity, today: string): LearnerView {
  const progress = new Map(activity.progress.map((p) => [p.episodeId, p]));
  const favourites = new Set(activity.favouriteEpisodeIds);
  const episodesBySubject = new Map<string, PlayableEpisode[]>();
  const byId = new Map<number, PlayableEpisode>();

  for (const subject of feed.subjects) {
    const list = subject.episodes.map((e): PlayableEpisode => {
      const p = progress.get(e.id);
      return {
        id: e.id,
        title: episodeTitle(e),
        picture: e.picture,
        providerVideoId: e.providerVideoId,
        sourceUrl: e.sourceUrl,
        subjectSlug: subject.slug,
        subjectName: subject.name,
        percent: p?.percent ?? 0,
        watched: p?.watched ?? false,
        favourite: favourites.has(e.id),
      };
    });
    episodesBySubject.set(subject.slug, list);
    for (const e of list) if (!byId.has(e.id)) byId.set(e.id, e);
  }

  const subjects = feed.subjects.map((subject) => {
    const list = episodesBySubject.get(subject.slug) ?? [];
    return { subject, watched: list.filter((e) => e.watched).length, total: list.length };
  });

  const continueWith = pickContinue(activity, byId, episodesBySubject, feed.subjects);
  const code = classCode(activity.classLevel);
  const recommended = feed.subjects
    .filter((s) => !code || s.classes.length === 0 || s.classes.includes(code))
    .flatMap((s) => episodesBySubject.get(s.slug) ?? [])
    .filter((e) => e.percent === 0 && e.id !== continueWith?.episode.id)
    .slice(0, 3);

  const watchedIds = activity.progress.filter((p) => p.watched).map((p) => p.episodeId);
  const streak = learningStreak(activity.learningDays, today);
  const challengesDone = activity.challengeKeys.length;
  const earned = new Set(
    earnedBadges({
      watchedEpisodeIds: watchedIds,
      bestStreak: streak.best,
      challengesDone,
      subjectEpisodeIds: feed.subjects.map((s) => s.episodes.map((e) => e.id)),
    }),
  );

  return {
    continueWith,
    recommended,
    favourites: activity.favouriteEpisodeIds.flatMap((id) => byId.get(id) ?? []),
    recent: activity.progress.slice(0, 5).flatMap((p) => {
      const episode = byId.get(p.episodeId);
      return episode ? [{ episode, lastWatchedAt: p.lastWatchedAt }] : [];
    }),
    subjects,
    stats: { watched: watchedIds.length, streak: streak.current, days: activity.learningDays.length, badges: earned.size },
    badges: BADGES.map((b) => ({ id: b.id, name: b.name, goal: b.goal, earned: earned.has(b.id) })),
    challengeDone: feed.content.challenge.show && activity.challengeKeys.includes(challengeKey(feed.content.challenge.prompt)),
    episodesBySubject,
  };
}

/** The episode to carry on with: one started but not finished, else the next in the last subject, else the very first. */
function pickContinue(
  activity: LearnerActivity,
  byId: Map<number, PlayableEpisode>,
  episodesBySubject: Map<string, PlayableEpisode[]>,
  subjects: readonly FeedSubject[],
): LearnerView["continueWith"] {
  const count = (slug: string) => {
    const list = episodesBySubject.get(slug) ?? [];
    return { watched: list.filter((e) => e.watched).length, total: list.length };
  };
  const unfinished = activity.progress.find((p) => !p.watched && byId.has(p.episodeId));
  const resume = unfinished ? byId.get(unfinished.episodeId) : undefined;
  if (resume) return { episode: resume, mode: "resume", ...count(resume.subjectSlug) };

  const last = activity.progress.find((p) => byId.has(p.episodeId));
  if (last) {
    const lastEpisode = byId.get(last.episodeId);
    const next = lastEpisode ? (episodesBySubject.get(lastEpisode.subjectSlug) ?? []).find((e) => !e.watched) : undefined;
    if (next) return { episode: next, mode: "next", ...count(next.subjectSlug) };
  }

  const first = subjects.flatMap((s) => episodesBySubject.get(s.slug) ?? []).find((e) => !e.watched);
  return first ? { episode: first, mode: last ? "next" : "start", ...count(first.subjectSlug) } : null;
}
