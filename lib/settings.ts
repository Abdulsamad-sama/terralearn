import "server-only";

import { getPayload } from "payload";
import config from "@/payload.config";
import type { Media } from "@/payload-types";

export type SiteSettings = {
  siteName: string;
  defaultSeoTitle: string;
  defaultSeoDesc: string;
  logoUrl: string | null;
  supportEmail: string | null;
  systemEmail: string | null;
  adminNotificationEmail: string | null;
  requireApprovalForPublish: boolean;
  enableMuxUploads: boolean;
  footerText: string | null;
  socialLinks: { label: string; url: string }[];
  defaultShareImageUrl: string | null;
};

const DEFAULT_SETTINGS: SiteSettings = {
  siteName: "TerraLearn",
  defaultSeoTitle: "TerraLearn — Learn through stories",
  defaultSeoDesc: "TerraLearn makes environmental and developmental education engaging, accessible and relevant to young people through powerful stories and media.",
  logoUrl: null,
  supportEmail: null,
  systemEmail: null,
  adminNotificationEmail: null,
  requireApprovalForPublish: true,
  enableMuxUploads: false,
  footerText: "Environmental and developmental education through storytelling.",
  socialLinks: [
    { label: "Facebook", url: "https://www.facebook.com/Terralearnhub/" },
    { label: "Instagram", url: "https://www.instagram.com/terralearnhub/" },
    { label: "TikTok", url: "https://www.tiktok.com/@terralearn__" },
    { label: "YouTube", url: "https://www.youtube.com/@terralearnhub" },
    { label: "LinkedIn", url: "https://www.linkedin.com/company/terra-learn/" },
  ],
  defaultShareImageUrl: null,
};

function populatedMedia(value: number | null | Media | undefined): Media | null {
  return typeof value === "object" && value !== null ? value : null;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const payload = await getPayload({ config });
    const settings = await payload.findGlobal({
      slug: "siteSettings",
      depth: 1,
      overrideAccess: false,
    });
    const logo = populatedMedia(settings.logo);
    const defaultShareImage = populatedMedia(settings.defaultShareImage);
    return {
      ...DEFAULT_SETTINGS,
      siteName: settings.siteName || DEFAULT_SETTINGS.siteName,
      defaultSeoTitle: settings.siteName || DEFAULT_SETTINGS.defaultSeoTitle,
      defaultSeoDesc: settings.tagline || DEFAULT_SETTINGS.defaultSeoDesc,
      logoUrl: logo?.url ?? null,
      supportEmail: settings.contactEmail ?? null,
      footerText: settings.footerText ?? null,
      socialLinks: (settings.socialLinks?.length ? settings.socialLinks : DEFAULT_SETTINGS.socialLinks).flatMap((item) =>
        typeof item.label === "string" && typeof item.url === "string"
          ? [{ label: item.label, url: item.url }]
          : [],
      ),
      defaultShareImageUrl: defaultShareImage?.url ?? null,
    };
  } catch (error) {
    console.error("Failed to fetch Payload site settings, using defaults", error);
    return DEFAULT_SETTINGS;
  }
}
