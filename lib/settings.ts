import "server-only";

import { getPayload } from "payload";
import config from "@/payload.config";
import type { Media } from "@/payload-types";
import { CACHE_TAGS, withCache } from "@/lib/cms/revalidate";
import { mediaSrc } from "@/lib/cms/media-url";
import {
  DEFAULT_COLOUR_SCHEME,
  resolveColourScheme,
  type ColourScheme,
} from "@/lib/design/colour-scheme";

export type SiteSettings = {
  siteName: string;
  defaultSeoTitle: string;
  defaultSeoDesc: string;
  logoUrl: string | null;
  supportEmail: string | null;
  systemEmail: string | null;
  adminNotificationEmail: string | null;
  enableMuxUploads: boolean;
  footerText: string | null;
  socialLinks: { label: string; url: string }[];
  defaultShareImageUrl: string | null;
  colourScheme: ColourScheme;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  siteName: "TerraLearn",
  defaultSeoTitle: "TerraLearn — Learn through stories",
  defaultSeoDesc: "TerraLearn makes environmental and developmental education engaging, accessible and relevant to young people through powerful stories and media.",
  logoUrl: null,
  supportEmail: null,
  systemEmail: null,
  adminNotificationEmail: null,
  enableMuxUploads: false,
  footerText: null,
  socialLinks: [],
  defaultShareImageUrl: null,
  colourScheme: DEFAULT_COLOUR_SCHEME,
};

function populatedMedia(value: number | null | Media | undefined): Media | null {
  return typeof value === "object" && value !== null ? value : null;
}

async function retryWithBackoff<T>(operation: () => Promise<T>, retries = 3): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt >= retries) {
        throw error;
      }

      const delayMs = 250 * 2 ** attempt;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw lastError instanceof Error ? lastError : new Error("Payload site-settings fetch failed");
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return withCache(
    async () => {
      const payload = await retryWithBackoff(() => getPayload({ config }));
      const settings = await retryWithBackoff(() =>
        payload.findGlobal({
          slug: "siteSettings",
          depth: 1,
          overrideAccess: false,
        })
      );

      const logo = populatedMedia(settings.logo);
      const defaultShareImage = populatedMedia(settings.defaultShareImage);
      return {
        ...DEFAULT_SETTINGS,
        siteName: settings.siteName || DEFAULT_SETTINGS.siteName,
        defaultSeoTitle: settings.siteName || DEFAULT_SETTINGS.defaultSeoTitle,
        defaultSeoDesc: settings.tagline || DEFAULT_SETTINGS.defaultSeoDesc,
        logoUrl: mediaSrc(logo?.url) ?? null,
        supportEmail: settings.contactEmail ?? null,
        footerText: settings.footerText ?? null,
        socialLinks: (settings.socialLinks ?? []).flatMap((item) =>
          typeof item.label === "string" && typeof item.url === "string"
            ? [{ label: item.label, url: item.url }]
            : [],
        ),
        defaultShareImageUrl: mediaSrc(defaultShareImage?.url) ?? null,
        colourScheme: resolveColourScheme(
          (settings as unknown as { colourScheme?: unknown }).colourScheme,
        ),
      };
    },
    ["payload-site-settings"],
    {
      tags: [CACHE_TAGS.global("siteSettings")],
    },
  );
}
