import "server-only";
import { getPayload, type Where } from "payload";
import config from "@/payload.config";
import { CACHE_TAGS, withCache } from "@/lib/cms/revalidate";
import { ContentUnavailableError } from "@/lib/errors";
import { mediaSrc } from "@/lib/cms/media-url";
import {
  ALL_CLASS_LEVELS,
  DEFAULT_LIBRARY,
  SUBJECT_COLOURS,
  SUBJECT_ICONS,
  isClassLevel,
  splitEpisodeTitle,
  type ClassLevel,
  type LibraryContent,
  type LibraryEpisode,
  type LibraryPicture,
  type LibrarySubject,
} from "@/components/pages/library/library-content";
import { isChoice } from "@/components/pages/site-wide/font-choices";
import { toStyledText } from "@/components/pages/site-wide/styled-text-data";
import { toTextStyle } from "@/components/pages/site-wide/text-style";
import type { Category, LibraryPage, Media, Video } from "@/payload-types";

const clean = (value: string | null | undefined): string | null => value?.trim() || null;

/* ── Page words (/admin → Learning Library page) ─────────────────────── */

/** Fills each empty box with its designed words, so no label is ever blank. */
function fill<K extends string>(defaults: Record<K, string>, saved: Partial<Record<K, string | null>> | null | undefined): Record<K, string> {
  const result = { ...defaults };
  for (const key in defaults) {
    const value = clean(saved?.[key]);
    if (value) result[key] = value;
  }
  return result;
}

/**
 * Turns what is saved in /admin → Learning Library page into the page's
 * words. Until that screen is saved for the first time, the approved
 * wording (DEFAULT_LIBRARY) is shown.
 */
export function mapLibraryGlobal(doc: LibraryPage): LibraryContent {
  if (!doc.updatedAt) return DEFAULT_LIBRARY;
  const d = DEFAULT_LIBRARY;
  const title = toStyledText(doc.hero?.title);
  return {
    hero: {
      title: title.length > 0 ? title : d.hero.title,
      titleStyle: toTextStyle(doc.hero?.titleStyle),
      intro: toStyledText(doc.hero?.intro),
      searchPlaceholder: clean(doc.hero?.searchPlaceholder) ?? d.hero.searchPlaceholder,
    },
    filters: fill(d.filters, doc.filters),
    results: fill(d.results, doc.results),
    subjectPage: fill(d.subjectPage, doc.subjectPage),
    seo: fill(d.seo, doc.seo),
  };
}

/** The Learning Library's words. Throws ContentUnavailableError if the CMS cannot be read. */
export async function getLibraryContent(): Promise<LibraryContent> {
  return withCache(
    async () => {
      try {
        const payload = await getPayload({ config });
        const doc = await payload.findGlobal({ slug: "libraryPage", depth: 0, overrideAccess: false });
        return mapLibraryGlobal(doc);
      } catch (error) {
        throw new ContentUnavailableError("Could not load the Learning Library page from the CMS.", { cause: error });
      }
    },
    ["payload-library-page"],
    { tags: [CACHE_TAGS.global("libraryPage")] },
  );
}

/* ── Subjects (Categories) and their episodes (Videos) ───────────────── */

function picture(media: Media | number | null | undefined, fallbackAlt: string): LibraryPicture | null {
  if (typeof media !== "object" || media === null) return null;
  const url = mediaSrc(media.url);
  return url ? { url, alt: clean(media.altText) ?? fallbackAlt } : null;
}

function classesOf(saved: readonly unknown[] | null | undefined): ClassLevel[] {
  return (saved ?? []).filter(isClassLevel);
}

/** Published episodes in their set order (lower sort numbers first, then newest first). */
export function publishedEpisodes(videos: readonly (Video | number)[]): Video[] {
  return videos
    .flatMap((video) => (typeof video === "object" && video._status === "published" ? [video] : []))
    .sort((a, b) => a.sortOrder - b.sortOrder || b.createdAt.localeCompare(a.createdAt));
}

export function toLibraryEpisode(video: Video): LibraryEpisode {
  const { number, title } = splitEpisodeTitle(video.title);
  return {
    id: video.id,
    slug: video.slug ?? String(video.id),
    title,
    description: clean(video.description) ?? "",
    number,
    providerVideoId: clean(video.providerVideoId),
    sourceUrl: clean(video.sourceUrl),
    isShort: video.isShort === true,
    picture: picture(video.cover, video.title),
  };
}

/**
 * A category as a Learning Library subject. Its classes are the ones set on
 * it, plus any set on its episodes, so the Class filter finds it either way.
 */
export function toLibrarySubject(category: Category, episodes: readonly Video[]): LibrarySubject {
  const own = classesOf(category.classes);
  const fromEpisodes = episodes.flatMap((video) => classesOf(video.classes));
  const classes = ALL_CLASS_LEVELS.filter((level) => own.includes(level) || fromEpisodes.includes(level));
  const first = episodes[0];
  const description = clean(category.description) ?? "";
  return {
    slug: category.slug,
    name: category.name.trim(),
    description,
    icon: isChoice(SUBJECT_ICONS, category.icon) ? category.icon : "globe",
    colour: isChoice(SUBJECT_COLOURS, category.colour) ? category.colour : "blue",
    classes,
    picture: picture(category.cover, category.name) ?? (first ? picture(first.cover, category.name) : null),
    episodeCount: episodes.length,
    searchText: [category.name, description, ...episodes.flatMap((video) => [video.title, video.description ?? ""])]
      .join(" ")
      .toLowerCase(),
  };
}

export async function findSubjects(where: Where): Promise<{ category: Category; episodes: Video[] }[]> {
  const payload = await getPayload({ config });
  const categories = await payload.find({
    collection: "categories",
    where: { and: [{ _status: { equals: "published" } }, where] },
    depth: 1,
    limit: 100,
    pagination: false,
    overrideAccess: false,
    sort: "sortOrder",
  });
  const ids = categories.docs.map((category) => category.id);
  // Fetched on their own (not through the category's video list) so each
  // episode's picture comes with it.
  const videos =
    ids.length === 0
      ? []
      : (
          await payload.find({
            collection: "videos",
            where: { and: [{ _status: { equals: "published" } }, { categories: { in: ids } }] },
            depth: 1,
            limit: 1000,
            pagination: false,
            overrideAccess: false,
          })
        ).docs;
  return categories.docs.map((category) => ({
    category,
    episodes: publishedEpisodes(
      videos.filter((video) =>
        (video.categories ?? []).some((entry) => (typeof entry === "object" ? entry.id : entry) === category.id),
      ),
    ),
  }));
}

/** Every subject shown in the Learning Library, in order. */
export async function getLibrarySubjects(): Promise<LibrarySubject[]> {
  return withCache(
    async () => {
      try {
        const found = await findSubjects({ showInLibrary: { not_equals: false } });
        return found.map(({ category, episodes }) => toLibrarySubject(category, episodes));
      } catch (error) {
        throw new ContentUnavailableError("Could not load the Learning Library subjects from the CMS.", { cause: error });
      }
    },
    ["payload-library-subjects"],
    { tags: [CACHE_TAGS.collection("categories"), CACHE_TAGS.collection("videos"), CACHE_TAGS.collection("media")] },
  );
}

/** One subject and its episodes, or null if there is no published subject at that address. */
export async function getLibrarySubject(slug: string): Promise<{ subject: LibrarySubject; episodes: LibraryEpisode[] } | null> {
  return withCache(
    async () => {
      try {
        const [found] = await findSubjects({ slug: { equals: slug } });
        if (!found) return null;
        return { subject: toLibrarySubject(found.category, found.episodes), episodes: found.episodes.map(toLibraryEpisode) };
      } catch (error) {
        throw new ContentUnavailableError(`Could not load the subject "${slug}" from the CMS.`, { cause: error });
      }
    },
    ["payload-library-subject", slug],
    {
      tags: [
        CACHE_TAGS.collection("categories"),
        CACHE_TAGS.doc("categories", slug),
        CACHE_TAGS.collection("videos"),
        CACHE_TAGS.collection("media"),
      ],
    },
  );
}

/** A subject with its episodes, as the learning app needs it. */
export type LibraryFeedSubject = LibrarySubject & { episodes: LibraryEpisode[] };

/**
 * Every Learning Library subject with its episodes, for the learning app
 * (served at /api/learn/home). Throws ContentUnavailableError if the CMS cannot be read.
 */
export async function getLibraryFeed(): Promise<LibraryFeedSubject[]> {
  return withCache(
    async () => {
      try {
        const found = await findSubjects({ showInLibrary: { not_equals: false } });
        return found.map(({ category, episodes }) => ({
          ...toLibrarySubject(category, episodes),
          episodes: episodes.map(toLibraryEpisode),
        }));
      } catch (error) {
        throw new ContentUnavailableError("Could not load the Learning Library for the learning app.", { cause: error });
      }
    },
    ["payload-library-feed"],
    { tags: [CACHE_TAGS.collection("categories"), CACHE_TAGS.collection("videos"), CACHE_TAGS.collection("media")] },
  );
}
