import "server-only";
import { getPayload } from "payload";
import config from "@/payload.config";
import { DEFAULT_BOOK_A_DEMO } from "@/components/pages/book-a-demo/book-a-demo-content";
import type { EnquiryPageContent } from "@/components/pages/enquiry-form/enquiry-page";
import { DEFAULT_PARTNER } from "@/components/pages/partner-with-us/partner-with-us-content";
import { toStyledText } from "@/components/pages/site-wide/styled-text-data";
import { toTextStyle } from "@/components/pages/site-wide/text-style";
import { CACHE_TAGS, withCache } from "@/lib/cms/revalidate";
import { ContentUnavailableError } from "@/lib/errors";
import type { DemoPage, PartnerPage } from "@/payload-types";

type Text = string | null | undefined;

/** Labels and buttons are never left blank: an emptied box shows the approved wording. */
const or = (value: Text, fallback: string): string => value?.trim() || fallback;
/** Hints: an emptied box hides them. */
const optional = (value: Text): string => value?.trim() ?? "";

/** The words of a list of choices: trimmed, without blanks or repeats. */
function labels(rows: { label: string }[] | null | undefined): string[] {
  return [...new Set((rows ?? []).map((row) => row.label.trim()).filter(Boolean))];
}

/** Everything the two pages have in common. */
function mapShared(doc: DemoPage | PartnerPage, d: EnquiryPageContent): EnquiryPageContent {
  const title = toStyledText(doc.title);
  return {
    title: title.length > 0 ? title : d.title,
    titleStyle: toTextStyle(doc.titleStyle),
    intro: toStyledText(doc.intro),
    form: {
      ...d.form,
      whoLabel: or(doc.form?.whoLabel, d.form.whoLabel),
      nameLabel: or(doc.form?.nameLabel, d.form.nameLabel),
      emailLabel: or(doc.form?.emailLabel, d.form.emailLabel),
      organisationLabel: or(doc.form?.organisationLabel, d.form.organisationLabel),
      messageLabel: or(doc.form?.messageLabel, d.form.messageLabel),
      messagePlaceholder: optional(doc.form?.messagePlaceholder),
      buttonLabel: or(doc.buttonLabel, d.form.buttonLabel),
      successHeading: or(doc.successHeading, d.form.successHeading),
      successMessage: or(doc.successMessage, d.form.successMessage),
    },
    whatsApp: {
      label: or(doc.whatsApp?.label, d.whatsApp.label),
      number: optional(doc.whatsApp?.number),
      message: optional(doc.whatsApp?.message),
    },
    seo: {
      metaTitle: or(doc.seo?.metaTitle, d.seo.metaTitle),
      metaDescription: or(doc.seo?.metaDescription, d.seo.metaDescription),
    },
  };
}

/** /admin → Book a Demo page. Until it is first saved, the approved wording is shown. */
export function mapDemoPage(doc: DemoPage): EnquiryPageContent {
  const d = DEFAULT_BOOK_A_DEMO;
  if (!doc.updatedAt) return d;
  const page = mapShared(doc, d);
  const nameBoxes = new Map((doc.form?.who ?? []).map((row) => [row.label.trim(), row.nameBox]));
  return {
    ...page,
    form: {
      ...page.form,
      who: labels(doc.form?.who).map((label) => ({ label, nameBox: nameBoxes.get(label) ?? "required" })),
      learnersLabel: or(doc.form?.learnersLabel, d.form.learnersLabel),
      learners: labels(doc.form?.learners),
    },
  };
}

/** /admin → Partner with Us page. Until it is first saved, the approved wording is shown. */
export function mapPartnerPage(doc: PartnerPage): EnquiryPageContent {
  const d = DEFAULT_PARTNER;
  if (!doc.updatedAt) return d;
  const page = mapShared(doc, d);
  const optional = new Set((doc.form?.interests ?? []).flatMap((row) => (row.organisationOptional ? [row.label.trim()] : [])));
  return {
    ...page,
    form: {
      ...page.form,
      who: labels(doc.form?.who).map((label) => ({ label, nameBox: "required" })),
      interestsLabel: or(doc.form?.interestsLabel, d.form.interestsLabel),
      interests: labels(doc.form?.interests).map((label) => ({ label, nameBox: optional.has(label) ? "optional" : "required" })),
    },
  };
}

/** Throws ContentUnavailableError if the CMS cannot be read. */
export async function getDemoPageContent(): Promise<EnquiryPageContent> {
  return withCache(
    async () => {
      try {
        const payload = await getPayload({ config });
        return mapDemoPage(await payload.findGlobal({ slug: "demoPage", depth: 0, overrideAccess: false }));
      } catch (error) {
        throw new ContentUnavailableError("Could not load the Book a Demo page from the CMS.", { cause: error });
      }
    },
    ["payload-demo-page", "whatsapp"],
    { tags: [CACHE_TAGS.global("demoPage")] },
  );
}

/** Throws ContentUnavailableError if the CMS cannot be read. */
export async function getPartnerPageContent(): Promise<EnquiryPageContent> {
  return withCache(
    async () => {
      try {
        const payload = await getPayload({ config });
        return mapPartnerPage(await payload.findGlobal({ slug: "partnerPage", depth: 0, overrideAccess: false }));
      } catch (error) {
        throw new ContentUnavailableError("Could not load the Partner with Us page from the CMS.", { cause: error });
      }
    },
    ["payload-partner-page", "whatsapp"],
    { tags: [CACHE_TAGS.global("partnerPage")] },
  );
}
