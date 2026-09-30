import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";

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
  enableMuxUploads: true,
};

export const getSiteSettings = unstable_cache(
  async (): Promise<SiteSettings> => {
    try {
      const dbSettings = await prisma.setting.findMany();
      const settingsMap = new Map(dbSettings.map(s => [s.key, s.value]));
      
      return {
        siteName: settingsMap.get("siteName") || DEFAULT_SETTINGS.siteName,
        defaultSeoTitle: settingsMap.get("defaultSeoTitle") || DEFAULT_SETTINGS.defaultSeoTitle,
        defaultSeoDesc: settingsMap.get("defaultSeoDesc") || DEFAULT_SETTINGS.defaultSeoDesc,
        logoUrl: settingsMap.get("logoUrl") || DEFAULT_SETTINGS.logoUrl,
        supportEmail: settingsMap.get("supportEmail") || DEFAULT_SETTINGS.supportEmail,
        systemEmail: settingsMap.get("systemEmail") || DEFAULT_SETTINGS.systemEmail,
        adminNotificationEmail: settingsMap.get("adminNotificationEmail") || DEFAULT_SETTINGS.adminNotificationEmail,
        requireApprovalForPublish: settingsMap.get("requireApprovalForPublish") === "true",
        enableMuxUploads: settingsMap.get("enableMuxUploads") !== "false",
      };
    } catch (error) {
      console.error("Failed to fetch site settings, using defaults", error);
      return DEFAULT_SETTINGS;
    }
  },
  ['global-site-settings'], // cache key
  { tags: ['settings'], revalidate: 3600 } 
);
