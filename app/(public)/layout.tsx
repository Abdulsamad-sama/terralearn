import Header from "@/components/Header";
import Footer from "@/components/Footer";

import { getSiteSettings } from "@/lib/settings";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();

  return (
    <div className="flex flex-col min-h-full">
      <Header settings={{ siteName: settings.siteName, logoUrl: settings.logoUrl }} />
      <main className="flex-1">
        {children}
      </main>
      <Footer settings={{ siteName: settings.siteName, supportEmail: settings.supportEmail }} />
    </div>
  );
}
