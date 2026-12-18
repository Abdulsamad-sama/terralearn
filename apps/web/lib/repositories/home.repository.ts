import "server-only";
import { getPayload } from "payload";
import config from "@/payload.config";
import { mediaSrc } from "@/lib/cms/media-url";
import { CACHE_TAGS, withCache } from "@/lib/cms/revalidate";
import { ContentUnavailableError } from "@/lib/errors";
import {
  DEFAULT_FEATURE_IMAGES,
  DEFAULT_HERO_IMAGE,
  DEFAULT_HOME,
  type HomeContent,
  type HomeImage,
  type HomeLink,
} from "@/components/pages/home/home-content";
import { toTextStyle } from "@/components/pages/site-wide/text-style";
import type { HomePage, Media } from "@/payload-types";

const clean = (value: string | null | undefined): string | null => value?.trim() || null;

/** A button shows only when both its text and its link are filled in. */
function link(label: string | null | undefined, url: string | null | undefined): HomeLink | null {
  const text = clean(label);
  const href = clean(url);
  return text && href ? { label: text, href } : null;
}

/** An uploaded picture, or the designed one when nothing (usable) is uploaded. */
function picture(upload: number | Media | null | undefined, designed: HomeImage | undefined): HomeImage {
  const src = typeof upload === "object" ? mediaSrc(upload?.url) : null;
  if (typeof upload === "object" && src && upload?.width && upload.height) {
    // Same-site uploads become /api/media/file/… so the image optimiser serves
    // them directly (an absolute www. address is refused by remotePatterns).
    return { src, alt: upload.altText?.trim() ?? "", width: upload.width, height: upload.height };
  }
  return designed ?? { src: null, alt: "", width: 600, height: 800 };
}

function mapHero(hero: HomePage["hero"]): HomeContent["hero"] {
  const card = hero.seriesCard;
  const cardButton = link(card?.buttonLabel, card?.buttonUrl);
  return {
    headline: hero.headline.trim(),
    leafWord: clean(hero.leafWord),
    headlineStyle: toTextStyle(hero.style),
    primaryButton: { label: hero.primaryLabel.trim(), href: hero.primaryUrl.trim() },
    secondaryButton: link(hero.secondaryLabel, hero.secondaryUrl),
    image: picture(hero.image, DEFAULT_HERO_IMAGE),
    seriesCard:
      card?.show !== false && clean(card?.title) && cardButton
        ? { status: clean(card?.status) ?? "", title: clean(card?.title) ?? "", button: cardButton }
        : null,
  };
}

function mapOffer(offer: HomePage["offer"]): HomeContent["offer"] {
  return {
    show: offer.show !== false,
    eyebrow: clean(offer.eyebrow) ?? "",
    heading: offer.heading.trim(),
    headingStyle: toTextStyle(offer.style),
    featureTitleStyle: toTextStyle(offer.featureTitleStyle),
    features: (offer.features ?? []).map((feature, index) => ({
      title: feature.title.trim(),
      body: feature.text.trim(),
      image: picture(feature.image, DEFAULT_FEATURE_IMAGES[index]),
    })),
  };
}

/**
 * Turns what is saved in /admin → Home into the page's content. Until the
 * Home screen is saved for the first time, the designed wording
 * (DEFAULT_HOME) is shown; after that, what is saved is shown.
 */
export function mapHomeGlobal(doc: HomePage): HomeContent {
  if (!doc.updatedAt) return DEFAULT_HOME;
  const { ticker, faq, closer, seo } = doc;

  return {
    hero: mapHero(doc.hero),
    ticker: {
      show: ticker?.show !== false,
      words: (ticker?.words ?? []).map((item) => item.word.trim()).filter(Boolean),
      style: toTextStyle(ticker?.style),
    },
    offer: mapOffer(doc.offer),
    faq: {
      show: faq.show !== false,
      heading: faq.heading.trim(),
      headingStyle: toTextStyle(faq.style),
      maxItems: Math.min(Math.max(faq.maxItems ?? DEFAULT_HOME.faq.maxItems, 1), 12),
      allFaqsLink: link(faq.allFaqsLabel, faq.allFaqsUrl),
      helpBefore: faq.helpBefore ?? "",
      helpLink: link(faq.helpLabel, faq.helpUrl),
      helpAfter: faq.helpAfter ?? "",
    },
    closer: {
      show: closer.show !== false,
      showSteamBlocks: closer.showSteamBlocks !== false,
      heading: closer.heading.trim(),
      headingStyle: toTextStyle(closer.style),
      primaryButton: { label: closer.primaryLabel.trim(), href: closer.primaryUrl.trim() },
      secondaryButton: link(closer.secondaryLabel, closer.secondaryUrl),
    },
    seo: {
      metaTitle: clean(seo?.metaTitle) ?? DEFAULT_HOME.seo.metaTitle,
      metaDescription: clean(seo?.metaDescription) ?? DEFAULT_HOME.seo.metaDescription,
    },
  };
}

/** The homepage content. Throws ContentUnavailableError if the CMS cannot be read. */
export async function getHomeContent(): Promise<HomeContent> {
  return withCache(
    async () => {
      try {
        const payload = await getPayload({ config });
        const doc = await payload.findGlobal({ slug: "homePage", depth: 1, overrideAccess: false });
        return mapHomeGlobal(doc);
      } catch (error) {
        throw new ContentUnavailableError("Could not load the homepage from the CMS.", { cause: error });
      }
    },
    ["payload-home-page"],
    { tags: [CACHE_TAGS.global("homePage")] },
  );
}
