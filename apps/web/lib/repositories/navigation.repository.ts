import "server-only";

import { getPayload } from "payload";
import config from "@/payload.config";
import { CACHE_TAGS, withCache } from "@/lib/cms/revalidate";
import { normalizeSiteLink } from "@/lib/site-links";

export type NavigationItem = {
  label: string;
  url: string;
};

export type NavigationData = {
  headerItems: NavigationItem[];
  cta: NavigationItem;
  footerLinks: NavigationItem[];
};

const DEFAULT_NAV: NavigationData = {
  headerItems: [
    { label: "How it works", url: "/about" },
    { label: "Explore STEM", url: "/courses" },
    { label: "Pricing", url: "/pricing" },
    { label: "SDG stories", url: "/explore" },
    { label: "For schools", url: "/partners" },
  ],
  cta: { label: "Get started", url: "/get-involved" },
  footerLinks: [
    { label: "Our approach", url: "/about" },
    { label: "STEM courses", url: "/courses" },
    { label: "SDG stories", url: "/explore" },
    { label: "Schools & NGOs", url: "/partners" },
    { label: "Pricing", url: "/pricing" },
    { label: "Contact", url: "/contact" },
    { label: "Privacy Policy", url: "/privacy" },
    { label: "Terms of Service", url: "/terms" },
  ],
};

function mapNavGlobal(nav: Awaited<ReturnType<typeof fetchNavGlobal>>): NavigationData {
  const headerItems = (nav.headerItems ?? []).map((item) => ({
    label: item.label,
    url: normalizeSiteLink(item.url),
  }));
  const footerLinks = (nav.footerLinks ?? []).map((item) => ({
    label: item.label,
    url: normalizeSiteLink(item.url),
  }));

  return {
    headerItems: headerItems.length > 0 ? headerItems : DEFAULT_NAV.headerItems,
    cta: {
      label: nav.cta?.label || DEFAULT_NAV.cta.label,
      url: normalizeSiteLink(nav.cta?.url || DEFAULT_NAV.cta.url),
    },
    footerLinks: footerLinks.length > 0 ? footerLinks : DEFAULT_NAV.footerLinks,
  };
}

async function fetchNavGlobal() {
  const payload = await getPayload({ config });
  return payload.findGlobal({ slug: "navigation", depth: 1, overrideAccess: false });
}

export async function getNavigation(): Promise<NavigationData> {
  return withCache(
    async () => {
      try {
        const nav = await fetchNavGlobal();
        return mapNavGlobal(nav);
      } catch (error) {
        console.warn(
          '[navigation] Could not fetch navigation global from CMS; falling back to static defaults.',
          error,
        );
        return DEFAULT_NAV;
      }
    },
    ["payload-navigation"],
    {
      tags: [CACHE_TAGS.global("navigation")],
    },
  );
}
