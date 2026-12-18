import "server-only";
import { getPayload } from "payload";
import config from "@/payload.config";
import { CACHE_TAGS, withCache } from "@/lib/cms/revalidate";
import { ContentUnavailableError } from "@/lib/errors";
import {
  DEFAULT_FAQS,
  type FaqGroup,
  type FaqGroupKey,
  type FaqsContent,
  type FaqsLink,
} from "@/components/pages/faqs/faqs-content";
import { toStyledText } from "@/components/pages/site-wide/styled-text-data";
import { toTextStyle } from "@/components/pages/site-wide/text-style";
import type { FaqsPage } from "@/payload-types";

const clean = (value: string | null | undefined): string | null => value?.trim() || null;

/** A button shows only when both its text and its link are filled in. */
function link(label: string | null | undefined, url: string | null | undefined): FaqsLink | null {
  const text = clean(label);
  const href = clean(url);
  return text && href ? { label: text, url: href } : null;
}

type SavedGroup = FaqsPage[FaqGroupKey];

function mapGroup(saved: SavedGroup | undefined, designed: FaqGroup): FaqGroup {
  return {
    show: saved?.show !== false,
    title: clean(saved?.title) ?? designed.title,
    titleStyle: toTextStyle(saved?.titleStyle),
    // A question without words, or without an answer, is left out.
    questions: (saved?.questions ?? []).flatMap((row) => {
      const question = row.question.trim();
      const answer = toStyledText(row.answer);
      return question && answer.length > 0 ? [{ question, answer }] : [];
    }),
  };
}

/**
 * Turns what is saved in /admin → FAQs page into the page's content. Until
 * that screen is saved for the first time, the approved wording
 * (DEFAULT_FAQS) is shown.
 */
export function mapFaqsGlobal(doc: FaqsPage): FaqsContent {
  if (!doc.updatedAt) return DEFAULT_FAQS;
  const d = DEFAULT_FAQS;
  const title = toStyledText(doc.hero.title);
  const closerHeading = toStyledText(doc.closer.heading);
  return {
    hero: {
      title: title.length > 0 ? title : d.hero.title,
      titleStyle: toTextStyle(doc.hero.titleStyle),
      intro: toStyledText(doc.hero.intro),
    },
    groups: {
      general: mapGroup(doc.general, d.groups.general),
      parents: mapGroup(doc.parents, d.groups.parents),
      schools: mapGroup(doc.schools, d.groups.schools),
      gettingStarted: mapGroup(doc.gettingStarted, d.groups.gettingStarted),
    },
    closer: {
      show: doc.closer.show !== false,
      heading: closerHeading.length > 0 ? closerHeading : d.closer.heading,
      headingStyle: toTextStyle(doc.closer.headingStyle),
      text: toStyledText(doc.closer.text),
      button: link(doc.closer.buttonLabel, doc.closer.buttonUrl) ?? d.closer.button,
    },
    seo: {
      metaTitle: clean(doc.seo?.metaTitle) ?? d.seo.metaTitle,
      metaDescription: clean(doc.seo?.metaDescription) ?? d.seo.metaDescription,
    },
  };
}

/** The FAQs page content. Throws ContentUnavailableError if the CMS cannot be read. */
export async function getFaqsContent(): Promise<FaqsContent> {
  return withCache(
    async () => {
      try {
        const payload = await getPayload({ config });
        const doc = await payload.findGlobal({ slug: "faqsPage", depth: 0, overrideAccess: false });
        return mapFaqsGlobal(doc);
      } catch (error) {
        throw new ContentUnavailableError("Could not load the FAQs page from the CMS.", { cause: error });
      }
    },
    ["payload-faqs-page"],
    { tags: [CACHE_TAGS.global("faqsPage")] },
  );
}
