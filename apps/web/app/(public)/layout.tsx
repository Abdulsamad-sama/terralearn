import Script from "next/script";
import { FrontendRootLayout } from "@/components/frontend-root-layout";
import { constructMetadata } from "@/lib/seo";
import { PageShell } from "@/components/site";
import { AnalyticsConsent } from "@/components/analytics-consent";

import { getSiteSettings } from "@/lib/settings";
import { getNavigation } from "@/lib/repositories/navigation.repository";
import { getFooter } from "@/lib/repositories/footer.repository";
import { buildColourSchemeCssVars } from "@/lib/design/colour-scheme";

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return constructMetadata({
    siteName: settings.siteName,
    defaultTitle: settings.defaultSeoTitle,
    defaultDescription: settings.defaultSeoDesc,
    image: settings.defaultShareImageUrl ?? undefined,
  });
}

export default async function PublicLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  const [settings, navigation, footer] = await Promise.all([
    getSiteSettings(),
    getNavigation(),
    getFooter(),
  ]);

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": settings.siteName,
    "url": "https://terralearn.org",
    "logo": settings.logoUrl ?? "https://terralearn.org/og-image.png",
    "description": "TerraLearn makes environmental and developmental education engaging, accessible and relevant to young people through powerful stories and media.",
    "sameAs": settings.socialLinks.map(({ url }) => url),
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": settings.siteName,
    "url": "https://terralearn.org",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://terralearn.org/explore?q={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <FrontendRootLayout style={buildColourSchemeCssVars(settings.colourScheme)}>
      <Script id="organization-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
      <Script id="website-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
      <PageShell
        settings={settings}
        navigation={navigation}
        footer={footer}
        modal={modal}
      >
        {children}
      </PageShell>
      <AnalyticsConsent />
    </FrontendRootLayout>
  );
}
