import "server-only";
import { getPayload } from "payload";
import config from "@/payload.config";
import { mediaSrc } from "@/lib/cms/media-url";
import { CACHE_TAGS, withCache } from "@/lib/cms/revalidate";
import { ContentUnavailableError } from "@/lib/errors";
import {
  DEFAULT_ABOUT,
  DEFAULT_ABOUT_PICTURE,
  type AboutContent,
  type AboutPicture,
} from "@/components/pages/about/about-content";
import type { AboutPage, Media } from "@/payload-types";

const clean = (value: string | null | undefined): string | null => value?.trim() || null;

function mapPicture(picture: AboutPage["picture"]): AboutPicture | null {
  if (picture?.show === false) return null;
  const image = picture?.image;
  if (typeof image === "object" && image !== null) return mapMedia(image);
  return DEFAULT_ABOUT_PICTURE;
}

function mapMedia(media: Media): AboutPicture {
  const src = mediaSrc(media.url);
  if (!src || !media.width || !media.height) return DEFAULT_ABOUT_PICTURE;
  return {
    src,
    alt: media.altText?.trim() ?? "",
    width: media.width,
    height: media.height,
  };
}

/**
 * Turns what is saved in /admin → About Us into the page's content.
 * Until the About Us screen is saved for the first time, the approved
 * wording (DEFAULT_ABOUT) is shown; after that, what is saved is shown.
 */
export function mapAboutGlobal(doc: AboutPage): AboutContent {
  if (!doc.updatedAt) return DEFAULT_ABOUT;

  const secondaryLabel = clean(doc.closer.secondaryLabel);
  const secondaryUrl = clean(doc.closer.secondaryUrl);

  return {
    hero: {
      eyebrow: clean(doc.hero.eyebrow) ?? "",
      title: doc.hero.title.trim(),
      quote: clean(doc.hero.quote) ?? "",
      intro: doc.hero.intro.trim(),
      introBold: clean(doc.hero.introBold),
    },
    why: {
      heading: doc.why.heading.trim(),
      paragraphs: (doc.why.paragraphs ?? []).map((p) => p.text.trim()).filter(Boolean),
      highlight: clean(doc.why.highlight),
    },
    approach: {
      heading: doc.approach.heading.trim(),
      intro: clean(doc.approach.intro) ?? "",
      points: (doc.approach.points ?? []).map((point) => ({
        title: point.title.trim(),
        text: point.text.trim(),
        linkWords: clean(point.linkWords),
        linkUrl: clean(point.linkUrl),
      })),
    },
    picture: mapPicture(doc.picture),
    mission: { heading: doc.mission.heading.trim(), text: doc.mission.text.trim() },
    vision: { heading: doc.vision.heading.trim(), text: doc.vision.text.trim() },
    closer: {
      heading: doc.closer.heading.trim(),
      text: clean(doc.closer.text) ?? "",
      primaryButton: { label: doc.closer.primaryLabel.trim(), url: doc.closer.primaryUrl.trim() },
      secondaryButton: secondaryLabel && secondaryUrl ? { label: secondaryLabel, url: secondaryUrl } : null,
    },
    seo: {
      metaTitle: clean(doc.seo?.metaTitle) ?? DEFAULT_ABOUT.seo.metaTitle,
      metaDescription: clean(doc.seo?.metaDescription) ?? DEFAULT_ABOUT.seo.metaDescription,
    },
  };
}

/** The About Us page content. Throws ContentUnavailableError if the CMS cannot be read. */
export async function getAboutContent(): Promise<AboutContent> {
  return withCache(
    async () => {
      try {
        const payload = await getPayload({ config });
        const doc = await payload.findGlobal({ slug: "aboutPage", depth: 1, overrideAccess: false });
        return mapAboutGlobal(doc);
      } catch (error) {
        throw new ContentUnavailableError("Could not load the About Us page from the CMS.", { cause: error });
      }
    },
    ["payload-about-page"],
    { tags: [CACHE_TAGS.global("aboutPage")] },
  );
}
