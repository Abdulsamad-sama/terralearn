import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Script from "next/script";
import { FrontendRootLayout } from "@/components/frontend-root-layout";
import { constructMetadata } from "@/lib/seo";

import { getSiteSettings } from "@/lib/settings";

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return constructMetadata({
    siteName: settings.siteName,
    defaultTitle: settings.defaultSeoTitle,
    defaultDescription: settings.defaultSeoDesc,
  });
}

export default async function PublicLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  const settings = await getSiteSettings();

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "TerraLearn",
    "url": "https://terralearn.org",
    "logo": "https://terralearn.org/og-image.png",
    "description": "TerraLearn makes environmental and developmental education engaging, accessible and relevant to young people through powerful stories and media.",
    "sameAs": [
      "https://x.com/learnterra"
    ]
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "TerraLearn",
    "url": "https://terralearn.org",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://terralearn.org/explore?q={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <FrontendRootLayout>
      <div className="flex flex-col min-h-full">
        <Script id="organization-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
        <Script id="website-schema" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
        <Header settings={{ siteName: settings.siteName, logoUrl: settings.logoUrl }} />
        <main className="flex-1">
          {children}
        </main>
        {modal}
        <Footer settings={{ siteName: settings.siteName, supportEmail: settings.supportEmail }} />
      </div>
    </FrontendRootLayout>
  );
}
