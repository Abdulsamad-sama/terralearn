import "server-only";
import { getPayload } from "payload";
import { convertLexicalToHTML } from "@payloadcms/richtext-lexical/html";
import config from "@/payload.config";
import { CACHE_TAGS, withCache } from "@/lib/cms/revalidate";
import { ContentUnavailableError } from "@/lib/errors";
import { mediaSrc } from "@/lib/cms/media-url";
import { parseYouTubeUrl } from "@/lib/video/youtube-shared";
import { findSubjects } from "@/lib/repositories/library.repository";
import type { LibraryPicture } from "@/components/pages/library/library-content";
import { SDG_GOALS, sdgStyle, topicStyle } from "@/components/pages/sdg/sdg-goals";
import {
  DEFAULT_SDG_WORDS,
  DEFAULT_TOPIC_WORDS,
  type SdgGoal,
  type SdgLink,
  type SdgQuiz,
  type SdgSeries,
  type SdgSeriesWords,
  type SdgVideo,
} from "@/components/pages/sdg/sdg-content";
import type { Category, Media, SdgGoal as SdgGoalDoc, Video } from "@/payload-types";

const clean = (value: string | null | undefined): string | null => value?.trim() || null;

type VideoSource = {
  source?: ("episode" | "url" | "upload") | null;
  episode?: number | Video | null;
  url?: string | null;
  file?: number | Media | null;
  title?: string | null;
  picture?: number | Media | null;
  id?: string | null;
};

function picture(media: Media | number | null | undefined, alt: string): LibraryPicture | null {
  if (typeof media !== "object" || media === null) return null;
  const url = mediaSrc(media.url);
  return url ? { url, alt: clean(media.altText) ?? alt } : null;
}

const youtubePicture = (id: string, alt: string): LibraryPicture => ({ url: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, alt });

/** A Vimeo page's player address, or null. */
export function vimeoEmbed(url: URL): string | null {
  if (!/(^|\.)vimeo\.com$/.test(url.hostname)) return null;
  const id = url.pathname.split("/").find((part) => /^\d+$/.test(part));
  return id ? `https://player.vimeo.com/video/${id}` : null;
}

/** What a pasted link plays: YouTube, Vimeo or a video file. Null for anything else. */
export function videoFromLink(link: string): Pick<SdgVideo, "kind" | "src"> | null {
  const youtube = parseYouTubeUrl(link);
  if (youtube) return { kind: "youtube", src: youtube.videoId };
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const vimeo = vimeoEmbed(url);
  if (vimeo) return { kind: "embed", src: vimeo };
  if (/\.(mp4|webm|m4v|mov)$/i.test(url.pathname)) return { kind: "file", src: url.toString() };
  return null;
}

/** A video saved in /admin as something to play, or null if it is not filled in (or its episode isn't published). */
export function toSdgVideo(saved: VideoSource, key: string): SdgVideo | null {
  const ownTitle = clean(saved.title);
  const source = saved.source ?? "episode";
  if (source === "episode") {
    const episode = saved.episode;
    if (typeof episode !== "object" || episode === null || episode._status !== "published") return null;
    const id = clean(episode.providerVideoId);
    if (!id) return null;
    const title = ownTitle ?? episode.title.trim();
    return { key, title, kind: "youtube", src: id, picture: picture(saved.picture, title) ?? picture(episode.cover, title) ?? youtubePicture(id, title) };
  }
  if (source === "url") {
    const link = clean(saved.url);
    const played = link ? videoFromLink(link) : null;
    if (!played) return null;
    const title = ownTitle ?? "Video";
    const fallback = played.kind === "youtube" ? youtubePicture(played.src, title) : null;
    return { key, title, ...played, picture: picture(saved.picture, title) ?? fallback };
  }
  const file = saved.file;
  if (typeof file !== "object" || file === null || !file.mimeType?.startsWith("video/")) return null;
  const src = mediaSrc(file.url);
  if (!src) return null;
  const title = ownTitle ?? "Video";
  return { key, title, kind: "file", src, picture: picture(saved.picture, title) };
}

function videos(list: readonly VideoSource[] | null | undefined, prefix: string): SdgVideo[] {
  return (list ?? []).flatMap((saved, index) => {
    const video = toSdgVideo(saved, `${prefix}-${saved.id ?? index}`);
    return video ? [video] : [];
  });
}

type SavedLink = { title: string; description?: string | null; url: string; id?: string | null };
function links(list: readonly SavedLink[] | null | undefined, prefix: string): SdgLink[] {
  return (list ?? []).flatMap((link, index) => {
    const url = clean(link.url);
    const title = clean(link.title);
    return url && title ? [{ key: `${prefix}-${link.id ?? index}`, title, description: clean(link.description) ?? "", url }] : [];
  });
}

/** The quizzes with at least one question that has 2–4 answers and exactly one ticked right. */
export function toSdgQuizzes(saved: SdgGoalDoc["quizzes"]): SdgQuiz[] {
  return (saved ?? []).flatMap((quiz, quizIndex) => {
    const questions = (quiz.questions ?? []).flatMap((question, index) => {
      const answers = (question.answers ?? []).flatMap((answer) => {
        const text = clean(answer.text);
        return text ? [{ text, correct: answer.correct === true }] : [];
      });
      const correct = answers.findIndex((answer) => answer.correct);
      const ticked = answers.filter((answer) => answer.correct).length;
      const text = clean(question.question);
      if (!text || answers.length < 2 || answers.length > 4 || ticked !== 1) return [];
      return [{ key: question.id ?? String(index), question: text, answers: answers.map((answer) => answer.text), correct, why: clean(question.why) ?? "" }];
    });
    const title = clean(quiz.title);
    return title && questions.length > 0 ? [{ key: quiz.id ?? String(quizIndex), title, questions }] : [];
  });
}

function richTextHtml(data: SdgGoalDoc["moreText"]): string {
  if (!data) return "";
  try {
    const html = convertLexicalToHTML({ data, disableContainer: true });
    // An editor left empty saves an empty paragraph.
    return html.replace(/<p>\s*(<br\s*\/?>)?\s*<\/p>/g, "").trim();
  } catch {
    return "";
  }
}

/** A topic as the pages show it. With the UN colours, numbers outside 1–17 are left out. */
export function toSdgGoal(doc: SdgGoalDoc, useSdgColours = true): SdgGoal | null {
  const style = topicStyle(doc.number, doc, useSdgColours);
  const fallback = useSdgColours ? sdgStyle(doc.number) : undefined;
  if (!style) return null;
  const slug = clean(doc.slug) ?? fallback?.slug;
  const name = clean(doc.name) ?? fallback?.name;
  if (!slug || !name) return null;
  const goalVideos = videos(doc.videos, `v${doc.number}`);
  const activities = links(doc.activities, `a${doc.number}`);
  const quizzes = toSdgQuizzes(doc.quizzes);
  const moreVideo = doc.moreVideo?.show === true ? toSdgVideo(doc.moreVideo, `m${doc.number}`) : null;
  return {
    number: doc.number,
    slug,
    name,
    colour: style.colour,
    darkText: style.darkText,
    icon: style.icon,
    description: clean(doc.description) ?? "",
    videos: goalVideos,
    activities,
    quizzes,
    more: { html: richTextHtml(doc.moreText), video: moreVideo, links: links(doc.moreLinks, `l${doc.number}`) },
    related: links(doc.related, `r${doc.number}`),
    live: goalVideos.length > 0 || activities.length > 0 || quizzes.length > 0,
  };
}

/** A goal with nothing added yet, used when its entry is missing from /admin. */
function emptyGoal(number: number): SdgGoal | null {
  const style = sdgStyle(number);
  if (!style) return null;
  return {
    ...style,
    description: "",
    videos: [],
    activities: [],
    quizzes: [],
    more: { html: "", video: null, links: [] },
    related: [],
    live: false,
  };
}

export function seriesWords(saved: Category["series"]): SdgSeriesWords {
  const d = saved?.useSdgColours === true ? DEFAULT_SDG_WORDS : DEFAULT_TOPIC_WORDS;
  const w = (value: string | null | undefined, fallback: string) => clean(value) ?? fallback;
  return {
    topicWord: w(saved?.topicWord, d.topicWord),
    eyebrow: w(saved?.eyebrow, d.eyebrow),
    fullSeriesButton: w(saved?.fullSeriesButton, d.fullSeriesButton),
    fullSeriesTitle: w(saved?.fullSeriesTitle, d.fullSeriesTitle),
    fullSeriesNote: w(saved?.fullSeriesNote, d.fullSeriesNote),
    goalsEyebrow: w(saved?.goalsEyebrow, d.goalsEyebrow),
    goalsHeading: w(saved?.goalsHeading, d.goalsHeading),
    goalsIntro: w(saved?.goalsIntro, d.goalsIntro),
    comingSoon: w(saved?.comingSoon, d.comingSoon),
    sections: {
      watch: w(saved?.watchHeading, d.sections.watch),
      activities: w(saved?.activitiesHeading, d.sections.activities),
      quizzes: w(saved?.quizzesHeading, d.sections.quizzes),
      more: w(saved?.moreHeading, d.sections.more),
      related: w(saved?.relatedHeading, d.sections.related),
    },
    signUp: {
      nudge: w(saved?.signUpNudge, d.signUp.nudge),
      title: w(saved?.signUpTitle, d.signUp.title),
      text: w(saved?.signUpText, d.signUp.text),
      button: w(saved?.signUpButton, d.signUp.button),
      logIn: w(saved?.logInLabel, d.signUp.logIn),
    },
  };
}

/** The full series: the videos set in /admin, or else every published episode of the subject in order. */
export function fullSeriesVideos(category: Category, episodes: readonly Video[]): SdgVideo[] {
  const set = videos(category.series?.fullSeries, "s");
  if (set.length > 0) return set;
  return episodes.flatMap((episode) => {
    const video = toSdgVideo({ source: "episode", episode }, `e${episode.id}`);
    return video ? [video] : [];
  });
}

/**
 * The subject's topics in order. The SDG Series always shows all 17 goals
 * (a goal missing from /admin shows as Coming soon).
 */
async function loadGoals(subjectId: number, useSdgColours: boolean): Promise<SdgGoal[]> {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: "sdg-goals",
    where: { subject: { equals: subjectId } },
    depth: 2,
    limit: 200,
    pagination: false,
    overrideAccess: false,
    sort: "number",
  });
  if (!useSdgColours) return docs.flatMap((doc) => toSdgGoal(doc, false) ?? []);
  return SDG_GOALS.flatMap(({ number }) => {
    const doc = docs.find((entry) => entry.number === number);
    const goal = doc ? toSdgGoal(doc, true) : emptyGoal(number);
    return goal ? [goal] : [];
  });
}

/**
 * A subject page with the Topics layout, or null when the subject doesn't
 * exist or keeps the list of episodes.
 */
export async function getSdgSeries(slug: string): Promise<SdgSeries | null> {
  return withCache(
    async () => {
      try {
        const [found] = await findSubjects({ slug: { equals: slug } });
        if (!found || found.category.series?.layout !== "goals") return null;
        const { category, episodes } = found;
        const payload = await getPayload({ config });
        // depth 2 so the full series' episodes come with their pictures.
        const full = await payload.findByID({ collection: "categories", id: category.id, depth: 2, overrideAccess: false });
        const firstPicture = episodes[0] ? picture(episodes[0].cover, category.name) : null;
        return {
          slug: category.slug,
          name: category.name.trim(),
          description: clean(category.description) ?? "",
          words: seriesWords(full.series),
          fullSeries: fullSeriesVideos(full, episodes),
          fullSeriesPicture: picture(full.series?.fullSeriesPicture, category.name) ?? picture(category.cover, category.name) ?? firstPicture,
          goals: await loadGoals(category.id, full.series?.useSdgColours === true),
        };
      } catch (error) {
        throw new ContentUnavailableError(`Could not load the series "${slug}" from the CMS.`, { cause: error });
      }
    },
    ["payload-sdg-series", slug],
    {
      tags: [
        CACHE_TAGS.collection("categories"),
        CACHE_TAGS.collection("videos"),
        CACHE_TAGS.collection("media"),
        CACHE_TAGS.collection("sdg-goals"),
      ],
    },
  );
}

/** Every subject that uses the Topics layout, for the learning app and the topic pages. */
export async function getSdgSeriesList(): Promise<SdgSeries[]> {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: "categories",
    where: { and: [{ _status: { equals: "published" } }, { "series.layout": { equals: "goals" } }] },
    depth: 0,
    limit: 10,
    pagination: false,
    overrideAccess: false,
  });
  const all = await Promise.all(docs.map((doc) => getSdgSeries(doc.slug)));
  return all.flatMap((series) => (series ? [series] : []));
}
