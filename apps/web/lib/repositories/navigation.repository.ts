import "server-only";

import { getPayload } from "payload";
import config from "@/payload.config";
import { CACHE_TAGS, withCache } from "@/lib/cms/revalidate";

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
    { label: "Explore", url: "/explore" },
    { label: "About", url: "/about" },
    { label: "Impact", url: "/impact" },
    { label: "Schools & Partners", url: "/partners" },
    { label: "Courses", url: "/courses" },
  ],
  cta: { label: "Get involved", url: "/get-involved" },
  footerLinks: [
    { label: "Explore", url: "/explore" },
    { label: "About", url: "/about" },
    { label: "Impact", url: "/impact" },
    { label: "Schools & Partners", url: "/partners" },
    { label: "Courses", url: "/courses" },
    { label: "Get involved", url: "/get-involved" },
    { label: "Contact", url: "/contact" },
    { label: "Privacy Policy", url: "/privacy" },
    { label: "Terms of Service", url: "/terms" },
  ],
};

function mapNavGlobal(nav: Awaited<ReturnType<typeof fetchNavGlobal>>): NavigationData {
  return {
    headerItems: (nav.headerItems ?? []).map((item) => ({
      label: item.label,
      url: item.url,
    })),
    cta: {
      label: nav.cta?.label || DEFAULT_NAV.cta.label,
      url: nav.cta?.url || DEFAULT_NAV.cta.url,
    },
    footerLinks: (nav.footerLinks ?? []).map((item) => ({
      label: item.label,
      url: item.url,
    })),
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
