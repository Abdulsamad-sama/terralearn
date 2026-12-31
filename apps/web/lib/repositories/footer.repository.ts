import "server-only";

import { getPayload } from "payload";
import config from "@/payload.config";
import { CACHE_TAGS, withCache } from "@/lib/cms/revalidate";
import type { NavigationItem } from "@/lib/repositories/navigation.repository";
import { normalizeSiteLink } from "@/lib/site-links";

export type FooterColumn = {
  heading: string | null;
  links: NavigationItem[];
};

export type FooterData = {
  tagline: string;
  columns: FooterColumn[];
  legalLinks: NavigationItem[];
  copyrightText: string;
  newsletter: {
    enabled: boolean;
    heading: string;
    description: string | null;
    buttonLabel: string;
  };
  showStaffLogin: boolean;
};

/** Used only when the CMS cannot be reached. Matches the Figma footer. */
export const DEFAULT_FOOTER: FooterData = {
  tagline: "Strengthening education with real-world application",
  columns: [
    {
      heading: "Explore",
      links: [
        { label: "About Us", url: "/about" },
        { label: "What We Offer", url: "/#what-we-offer" },
        { label: "Schools & Partners", url: "/partners" },
        { label: "FAQs", url: "/#faqs" },
      ],
    },
    {
      heading: "Get in touch",
      links: [
        { label: "Book a Demo", url: "/book-a-demo" },
        { label: "General inquiries", url: "/partner-with-us" },
      ],
    },
  ],
  legalLinks: [
    { label: "Privacy Policy", url: "/privacy" },
    { label: "Terms of Use", url: "/terms" },
  ],
  copyrightText: "© {year} TerraLearn. All rights reserved.",
  newsletter: {
    enabled: false,
    heading: "Subscribe to our newsletter",
    description: null,
    buttonLabel: "Subscribe",
  },
  showStaffLogin: true,
};

/**
 * What is saved in /admin → Footer is what shows: empty columns, links or
 * tagline show nothing. DEFAULT_FOOTER is only used when the CMS cannot be
 * reached, so the page still has a footer.
 */
export function mapFooterGlobal(doc: Awaited<ReturnType<typeof fetchFooterGlobal>>): FooterData {
  const columns: FooterColumn[] = (doc.columns ?? [])
    .slice(0, 4)
    .map((col) => ({
      heading: col.heading?.trim() || null,
      links: (col.links ?? []).map((item) => ({
        label: item.label,
        url: normalizeSiteLink(item.url),
      })),
    }))
    .filter((col) => col.links.length > 0);

  const legalLinks: NavigationItem[] = (doc.legalLinks ?? []).map((item) => ({
    label: item.label,
    url: normalizeSiteLink(item.url),
  }));

  return {
    tagline: doc.tagline?.trim() ?? "",
    columns,
    legalLinks,
    copyrightText: doc.copyrightText?.trim() || DEFAULT_FOOTER.copyrightText,
    newsletter: {
      enabled: Boolean(doc.newsletter?.enabled),
      heading: doc.newsletter?.heading?.trim() || DEFAULT_FOOTER.newsletter.heading,
      description: doc.newsletter?.description?.trim() || null,
      buttonLabel: doc.newsletter?.buttonLabel?.trim() || DEFAULT_FOOTER.newsletter.buttonLabel,
    },
    showStaffLogin: doc.showStaffLogin ?? true,
  };
}

async function fetchFooterGlobal() {
  const payload = await getPayload({ config });
  return payload.findGlobal({ slug: "footer", depth: 1, overrideAccess: false });
}

export async function getFooter(): Promise<FooterData> {
  return withCache(
    async () => {
      try {
        const doc = await fetchFooterGlobal();
        return mapFooterGlobal(doc);
      } catch (error) {
        console.warn(
          "[footer] Could not fetch footer global from CMS; falling back to static defaults.",
          error,
        );
        return DEFAULT_FOOTER;
      }
    },
    ["payload-footer", "general-inquiries"],
    {
      tags: [CACHE_TAGS.global("footer")],
    },
  );
}

