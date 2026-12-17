import type { ReactNode } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SiteBrandProvider } from "@/components/site/site-brand-context";
import type { NavigationData } from "@/lib/repositories/navigation.repository";
import type { FooterData } from "@/lib/repositories/footer.repository";

export interface PageShellProps {
  children: ReactNode;
  settings?: {
    siteName: string;
    logoUrl: string | null;
    supportEmail?: string | null;
    footerText?: string | null;
    socialLinks?: { label: string; url: string }[];
  };
  navigation?: NavigationData;
  footer?: FooterData;
  modal?: ReactNode;
}

/**
 * PageShell primitive:
 * Standard wrapper providing skip-to-content accessibility link,
 * sticky site Header, main content container with #main-content anchor,
 * and dark band Footer.
 */
export function PageShell({
  children,
  settings = { siteName: "TerraLearn", logoUrl: null },
  navigation,
  footer,
  modal,
}: PageShellProps) {
  return (
    <SiteBrandProvider value={{ siteName: settings.siteName, logoUrl: settings.logoUrl }}>
      <div className="flex min-h-screen flex-col bg-paper text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-100 focus:bg-lime focus:px-4 focus:py-3 focus:text-xs focus:font-bold focus:text-ink focus:ring-2 focus:ring-green focus:ring-offset-2"
        >
          Skip to content
        </a>

        <Header settings={settings} navigation={navigation} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        {modal}
        <Footer
          settings={{
            siteName: settings.siteName,
            supportEmail: settings.supportEmail ?? null,
            footerText: settings.footerText ?? null,
            logoUrl: settings.logoUrl ?? null,
            socialLinks: settings.socialLinks ?? [],
          }}
          navigation={navigation}
          footer={footer}
        />
      </div>
    </SiteBrandProvider>
  );
}
