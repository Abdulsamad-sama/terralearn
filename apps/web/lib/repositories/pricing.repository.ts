import "server-only";
import { getPayload } from "payload";
import config from "@/payload.config";
import { mediaSrc } from "@/lib/cms/media-url";
import { CACHE_TAGS, withCache } from "@/lib/cms/revalidate";
import { ContentUnavailableError } from "@/lib/errors";
import {
  AUDIENCE_ICONS,
  DEFAULT_PRICING,
  type PricingContent,
  type PricingLink,
  type PricingPicture,
} from "@/components/pages/pricing/pricing-content";
import { isChoice } from "@/components/pages/site-wide/font-choices";
import { toStyledText } from "@/components/pages/site-wide/styled-text-data";
import { toTextStyle } from "@/components/pages/site-wide/text-style";
import type { Media, PricingPage } from "@/payload-types";

const clean = (value: string | null | undefined): string | null => value?.trim() || null;
/** Optional words: an emptied box hides them. */
const optional = (value: string | null | undefined): string => value?.trim() ?? "";

/** A button shows only when both its text and its link are filled in. */
function link(label: string | null | undefined, url: string | null | undefined): PricingLink | null {
  const text = clean(label);
  const href = clean(url);
  return text && href ? { label: text, url: href } : null;
}

/** Hidden, uploaded, or the designed character. */
function picture(show: boolean | null | undefined, upload: number | Media | null | undefined, designed: PricingPicture | null): PricingPicture | null {
  if (show === false) return null;
  const src = typeof upload === "object" ? mediaSrc(upload?.url) : null;
  if (typeof upload === "object" && src && upload?.width && upload.height) {
    return { src, alt: upload.altText?.trim() ?? "", width: upload.width, height: upload.height };
  }
  return designed;
}

function mapHero(saved: PricingPage["hero"]): PricingContent["hero"] {
  const d = DEFAULT_PRICING.hero;
  const title = toStyledText(saved.title);
  return {
    eyebrow: optional(saved.eyebrow),
    title: title.length > 0 ? title : d.title,
    titleStyle: toTextStyle(saved.titleStyle),
    titleNote: optional(saved.titleNote),
    intro: toStyledText(saved.intro),
    audiences: (saved.audiences ?? []).flatMap((row) => {
      const label = row.label.trim();
      return label ? [{ label, icon: isChoice(AUDIENCE_ICONS, row.icon) ? row.icon : "home" }] : [];
    }),
  };
}

function mapPlan(saved: PricingPage["plan"] | undefined): PricingContent["plan"] {
  const d = DEFAULT_PRICING.plan;
  return {
    label: optional(saved?.label),
    // The big word is never left blank.
    price: clean(saved?.price) ?? d.price,
    priceNote: optional(saved?.priceNote),
    subline: optional(saved?.subline),
    features: (saved?.features ?? []).flatMap((row) => {
      const title = row.title.trim();
      return title ? [{ title, text: optional(row.text) }] : [];
    }),
    button: link(saved?.buttonLabel, saved?.buttonUrl),
    footnote: optional(saved?.footnote),
    leftPicture: picture(saved?.showLeftPicture, saved?.leftPicture, d.leftPicture),
    rightPicture: picture(saved?.showRightPicture, saved?.rightPicture, d.rightPicture),
  };
}

function mapNotify(saved: PricingPage["notify"]): PricingContent["notify"] {
  const d = DEFAULT_PRICING.notify;
  const heading = toStyledText(saved.heading);
  return {
    show: saved.show !== false,
    stickerBig: optional(saved.stickerBig),
    stickerSmall: optional(saved.stickerSmall),
    badge: optional(saved.badge),
    heading: heading.length > 0 ? heading : d.heading,
    headingStyle: toTextStyle(saved.headingStyle),
    text: toStyledText(saved.text),
    placeholder: clean(saved.placeholder) ?? d.placeholder,
    buttonLabel: clean(saved.buttonLabel) ?? d.buttonLabel,
    successMessage: clean(saved.successMessage) ?? d.successMessage,
  };
}

/**
 * Turns what is saved in /admin → Pricing page into the page's content.
 * Until that screen is saved for the first time, the approved wording
 * (DEFAULT_PRICING) is shown.
 */
export function mapPricingGlobal(doc: PricingPage): PricingContent {
  if (!doc.updatedAt) return DEFAULT_PRICING;
  const d = DEFAULT_PRICING;
  return {
    hero: mapHero(doc.hero),
    plan: mapPlan(doc.plan),
    notify: mapNotify(doc.notify),
    faqLine: {
      show: doc.faqLine?.show !== false,
      text: optional(doc.faqLine?.text),
      link: link(doc.faqLine?.linkLabel, doc.faqLine?.linkUrl),
    },
    seo: {
      metaTitle: clean(doc.seo?.metaTitle) ?? d.seo.metaTitle,
      metaDescription: clean(doc.seo?.metaDescription) ?? d.seo.metaDescription,
    },
  };
}

/** The Pricing page content. Throws ContentUnavailableError if the CMS cannot be read. */
export async function getPricingContent(): Promise<PricingContent> {
  return withCache(
    async () => {
      try {
        const payload = await getPayload({ config });
        const doc = await payload.findGlobal({ slug: "pricingPage", depth: 1, overrideAccess: false });
        return mapPricingGlobal(doc);
      } catch (error) {
        throw new ContentUnavailableError("Could not load the Pricing page from the CMS.", { cause: error });
      }
    },
    ["payload-pricing-page"],
    { tags: [CACHE_TAGS.global("pricingPage")] },
  );
}
