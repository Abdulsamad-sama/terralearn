import { Inter, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { constructMetadata } from "@/lib/seo";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

import { getSiteSettings } from "@/lib/settings";
import { Toaster } from "@/components/ui/sonner";

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return constructMetadata({
    siteName: settings.siteName,
    defaultTitle: settings.defaultSeoTitle,
    defaultDescription: settings.defaultSeoDesc,
  });
}
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={cn("h-full", "antialiased", "scroll-smooth", inter.variable, "font-sans", geist.variable)}>
      <body className="min-h-full font-sans">
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
