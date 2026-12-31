import "server-only";
import { redirect } from "next/navigation";
import { getLearnerActivity, lagosDay, type LearnerActivity } from "@terralearn/lms";
import { requireAccount, type CurrentAccount } from "@/lib/account";
import type { LearnerPicture } from "@/components/learner/picture";
import { getLearnerFeed, LibraryUnavailableError, type LearnerFeed } from "./feed";
import { buildLearnerView, type LearnerView } from "./view";

export interface LearnerPage {
  account: CurrentAccount;
  activity: LearnerActivity;
  picture: LearnerPicture;
  /** Null when the website's library can't be read right now. */
  feed: LearnerFeed | null;
  view: LearnerView | null;
}

/** Everything a learner page needs. Grown-ups are sent to their own dashboard. */
export async function loadLearnerPage(): Promise<LearnerPage> {
  const account = await requireAccount();
  if (account.actor.role !== "LEARNER") redirect("/dashboard");
  const [activity, feed] = await Promise.all([
    getLearnerActivity(account.actor),
    getLearnerFeed().catch((error: unknown) => {
      if (error instanceof LibraryUnavailableError) {
        console.error(error.message, error.cause);
        return null;
      }
      throw error;
    }),
  ]);
  const picture: LearnerPicture = activity.avatar.hasPhoto
    ? { kind: "photo", src: `/api/avatar/${activity.learnerProfileId}?v=${activity.avatar.updatedAt?.getTime() ?? 0}` }
    : { kind: "character", character: activity.avatar.character ?? "ayo" };
  return {
    account,
    activity,
    picture,
    feed,
    view: feed ? buildLearnerView(feed, activity, lagosDay(new Date())) : null,
  };
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;
