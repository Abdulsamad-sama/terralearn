import "server-only";
import { getPayload } from "payload";
import config from "@/payload.config";
import { mediaSrc } from "@/lib/cms/media-url";
import { CACHE_TAGS, withCache } from "@/lib/cms/revalidate";
import { ContentUnavailableError } from "@/lib/errors";
import {
  DEFAULT_SCHOOLS,
  ICON_COLOURS,
  POINT_ICONS,
  type AudienceSection,
  type SchoolsContent,
  type SchoolsLink,
  type SchoolsPicture,
} from "@/components/pages/schools/schools-content";
import { isChoice } from "@/components/pages/site-wide/font-choices";
import { toStyledText } from "@/components/pages/site-wide/styled-text-data";
import { toTextStyle } from "@/components/pages/site-wide/text-style";
import type { Media, SchoolsPage } from "@/payload-types";

const clean = (value: string | null | undefined): string | null => value?.trim() || null;

/** A button shows only when both its text and its link are filled in. */
function link(label: string | null | undefined, url: string | null | undefined): SchoolsLink | null {
  const text = clean(label);
  const href = clean(url);
  return text && href ? { label: text, url: href } : null;
}

/** Hidden, uploaded, or the designed picture. */
function picture(show: boolean | null | undefined, upload: number | Media | null | undefined, designed: SchoolsPicture | null): SchoolsPicture | null {
  if (show === false) return null;
  const src = typeof upload === "object" ? mediaSrc(upload?.url) : null;
  if (typeof upload === "object" && src && upload?.width && upload.height) {
    return { src, alt: upload.altText?.trim() ?? "", width: upload.width, height: upload.height };
  }
  return designed;
}

type SavedAudience = SchoolsPage["schools"];

function mapAudience(saved: SavedAudience, designed: AudienceSection): AudienceSection {
  return {
    show: saved.show !== false,
    label: clean(saved.label) ?? "",
    heading: toStyledText(saved.heading),
    headingStyle: toTextStyle(saved.headingStyle),
    intro: toStyledText(saved.intro),
    points: (saved.points ?? []).map((point) => ({
      icon: isChoice(POINT_ICONS, point.icon) ? point.icon : "star",
      colour: isChoice(ICON_COLOURS, point.colour) ? point.colour : "blue",
      title: point.title.trim(),
      text: toStyledText(point.text),
    })),
    extraHeading: toStyledText(saved.extraHeading),
    extraText: toStyledText(saved.extraText),
    picture: picture(saved.showPicture, saved.picture, designed.picture),
    button: link(saved.buttonLabel, saved.buttonUrl),
  };
}

/**
 * Turns what is saved in /admin → Schools & Organisations into the page's
 * content. Until that screen is saved for the first time, the approved
 * wording (DEFAULT_SCHOOLS) is shown.
 */
export function mapSchoolsGlobal(doc: SchoolsPage): SchoolsContent {
  if (!doc.updatedAt) return DEFAULT_SCHOOLS;
  const d = DEFAULT_SCHOOLS;
  const title = toStyledText(doc.hero.title);
  const closerHeading = toStyledText(doc.closer.heading);
  return {
    hero: {
      title: title.length > 0 ? title : d.hero.title,
      titleStyle: toTextStyle(doc.hero.titleStyle),
      lead: toStyledText(doc.hero.lead),
      text: toStyledText(doc.hero.text),
      primaryButton: link(doc.hero.primaryLabel, doc.hero.primaryUrl) ?? d.hero.primaryButton,
      secondaryButton: link(doc.hero.secondaryLabel, doc.hero.secondaryUrl),
    },
    schools: mapAudience(doc.schools, d.schools),
    organisations: mapAudience(doc.organisations, d.organisations),
    closer: {
      show: doc.closer.show !== false,
      heading: closerHeading.length > 0 ? closerHeading : d.closer.heading,
      headingStyle: toTextStyle(doc.closer.headingStyle),
      text: toStyledText(doc.closer.text),
      button: link(doc.closer.buttonLabel, doc.closer.buttonUrl) ?? d.closer.button,
      picture: picture(doc.closer.showPicture, doc.closer.picture, d.closer.picture),
    },
    seo: {
      metaTitle: clean(doc.seo?.metaTitle) ?? d.seo.metaTitle,
      metaDescription: clean(doc.seo?.metaDescription) ?? d.seo.metaDescription,
    },
  };
}

/** The Schools & Organisations page content. Throws ContentUnavailableError if the CMS cannot be read. */
export async function getSchoolsContent(): Promise<SchoolsContent> {
  return withCache(
    async () => {
      try {
        const payload = await getPayload({ config });
        const doc = await payload.findGlobal({ slug: "schoolsPage", depth: 1, overrideAccess: false });
        return mapSchoolsGlobal(doc);
      } catch (error) {
        throw new ContentUnavailableError("Could not load the Schools & Organisations page from the CMS.", { cause: error });
      }
    },
    ["payload-schools-page"],
    { tags: [CACHE_TAGS.global("schoolsPage")] },
  );
}
