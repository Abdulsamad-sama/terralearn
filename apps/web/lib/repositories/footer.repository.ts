import "server-only";

import { getPayload } from "payload";
import config from "@/payload.config";
import { CACHE_TAGS, withCache } from "@/lib/cms/revalidate";
import type { NavigationItem } from "@/lib/repositories/navigation.repository";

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

export const DEFAULT_FOOTER: FooterData = {
  tagline: "Learn it by doing it. Curious minds build a better world.",
  columns: [
    {
      heading: null,
      links: [
        { label: "Our approach", url: "/about" },
        { label: "SDG stories", url: "/explore" },
        { label: "Contact", url: "/contact" },
      ],
    },
    {
      heading: null,
      links: [
        { label: "STEM courses", url: "/courses" },
        { label: "Schools & NGOs", url: "/partners" },
        { label: "Pricing", url: "/pricing" },
      ],
    },
  ],
  legalLinks: [
    { label: "Privacy Policy", url: "/privacy" },
    { label: "Terms of Service", url: "/terms" },
  ],
  copyrightText: "© {year} TerraLearn · Made for curious minds, ages 5–15.",
  newsletter: {
    enabled: false,
    heading: "Subscribe to our newsletter",
    description: null,
    buttonLabel: "Subscribe",
  },
  showStaffLogin: true,
};

function mapFooterGlobal(doc: Awaited<ReturnType<typeof fetchFooterGlobal>>): FooterData {
  const columns: FooterColumn[] = (doc.columns ?? [])
    .slice(0, 4)
    .map((col) => ({
      heading: col.heading?.trim() || null,
      links: (col.links ?? []).map((item) => ({
        label: item.label,
        url: item.url,
      })),
    }))
    .filter((col) => col.links.length > 0);

  const legalLinks: NavigationItem[] = (doc.legalLinks ?? []).map((item) => ({
    label: item.label,
    url: item.url,
  }));

  return {
    tagline: doc.tagline?.trim() || DEFAULT_FOOTER.tagline,
    columns: columns.length > 0 ? columns : DEFAULT_FOOTER.columns,
    legalLinks: legalLinks.length > 0 ? legalLinks : DEFAULT_FOOTER.legalLinks,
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
    ["payload-footer"],
    {
      tags: [CACHE_TAGS.global("footer")],
    },
  );
}

