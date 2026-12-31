import "server-only";
import { getPayload } from "payload";
import config from "@/payload.config";
import { CACHE_TAGS, withCache } from "@/lib/cms/revalidate";
import { ContentUnavailableError } from "@/lib/errors";
import { DEFAULT_LEARNER_HOME, type LearnerHomeContent } from "@/components/pages/learner-home/learner-home-content";
import type { LearnerHome } from "@/payload-types";

const clean = (value: string | null | undefined): string | null => value?.trim() || null;

function fill<K extends string>(defaults: Record<K, string>, saved: Partial<Record<K, string | null>> | null | undefined): Record<K, string> {
  const result = { ...defaults };
  for (const key in defaults) {
    const value = clean(saved?.[key]);
    if (value) result[key] = value;
  }
  return result;
}

/**
 * Turns what is saved in /admin → Learning app home into the app's words.
 * Empty boxes fall back to the designed wording. The challenge only shows
 * when it is ticked on and has words.
 */
export function mapLearnerHomeGlobal(doc: LearnerHome): LearnerHomeContent {
  const d = DEFAULT_LEARNER_HOME;
  if (!doc.updatedAt) return d;
  const prompt = clean(doc.challenge?.prompt) ?? "";
  return {
    greeting: fill(d.greeting, doc.greeting),
    challenge: {
      show: doc.challenge?.show === true && prompt.length > 0,
      label: clean(doc.challenge?.label) ?? d.challenge.label,
      prompt,
      buttonLabel: clean(doc.challenge?.buttonLabel) ?? d.challenge.buttonLabel,
      doneMessage: clean(doc.challenge?.doneMessage) ?? d.challenge.doneMessage,
    },
    headings: fill(d.headings, doc.headings),
  };
}

/** The learning app home's words. Throws ContentUnavailableError if the CMS cannot be read. */
export async function getLearnerHomeContent(): Promise<LearnerHomeContent> {
  return withCache(
    async () => {
      try {
        const payload = await getPayload({ config });
        const doc = await payload.findGlobal({ slug: "learnerHome", depth: 0, overrideAccess: false });
        return mapLearnerHomeGlobal(doc);
      } catch (error) {
        throw new ContentUnavailableError("Could not load the learning app home words from the CMS.", { cause: error });
      }
    },
    ["payload-learner-home"],
    { tags: [CACHE_TAGS.global("learnerHome")] },
  );
}
