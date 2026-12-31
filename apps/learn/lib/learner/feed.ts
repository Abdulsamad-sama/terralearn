import "server-only";
import { z } from "zod";
import { WEBSITE_URL } from "@/lib/brand";

/**
 * The Learning Library and the home's words, read from the website
 * (/api/learn/home), where they are edited in /admin. Checked with Zod
 * because it comes from another app.
 */

const picture = z.object({ url: z.string().url(), alt: z.string() }).nullable();

const episodeSchema = z.object({
  id: z.number().int(),
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  number: z.string(),
  providerVideoId: z.string().nullable(),
  sourceUrl: z.string().nullable(),
  picture,
});

const subjectSchema = z.object({
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  icon: z.string(),
  colour: z.string(),
  classes: z.array(z.string()),
  picture,
  episodeCount: z.number().int(),
  episodes: z.array(episodeSchema),
});

const feedSchema = z.object({
  content: z.object({
    greeting: z.object({ line: z.string() }),
    challenge: z.object({ show: z.boolean(), label: z.string(), prompt: z.string(), buttonLabel: z.string(), doneMessage: z.string() }),
    headings: z.object({
      continueLabel: z.string(),
      library: z.string(),
      libraryIntro: z.string(),
      recommended: z.string(),
      journey: z.string(),
      badges: z.string(),
      favourites: z.string(),
      favouritesEmpty: z.string(),
      progressIntro: z.string(),
    }),
  }),
  subjects: z.array(subjectSchema),
});

export type FeedEpisode = z.infer<typeof episodeSchema>;
export type FeedSubject = z.infer<typeof subjectSchema>;
export type LearnerFeed = z.infer<typeof feedSchema>;
export type HomeWords = LearnerFeed["content"];

export class LibraryUnavailableError extends Error {}

/** The feed, cached for five minutes. Throws LibraryUnavailableError if the website can't be read. */
export async function getLearnerFeed(): Promise<LearnerFeed> {
  let response: Response;
  try {
    response = await fetch(`${WEBSITE_URL}/api/learn/home`, { next: { revalidate: 300 } });
  } catch (error) {
    throw new LibraryUnavailableError("Could not reach the website for the Learning Library.", { cause: error });
  }
  if (!response.ok) throw new LibraryUnavailableError(`The website answered ${response.status} for the Learning Library.`);
  const parsed = feedSchema.safeParse(await response.json());
  if (!parsed.success) throw new LibraryUnavailableError("The Learning Library from the website was not in the expected shape.", { cause: parsed.error });
  return parsed.data;
}
