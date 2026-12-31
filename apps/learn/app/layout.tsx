import type { Metadata } from "next";
import localFont from "next/font/local";
import { Nunito } from "next/font/google";
import { APP_URL } from "@/lib/seo";
import "./globals.css";
import "./learner.css";

const nunito = Nunito({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "600", "700", "800", "900"],
  variable: "--font-nunito",
});

// Cabinet Grotesk (Fontshare, ITF Free Font License), the website's display font.
const cabinet = localFont({
  src: [
    { path: "./fonts/CabinetGrotesk-Bold.woff2", weight: "700", style: "normal" },
    { path: "./fonts/CabinetGrotesk-Extrabold.woff2", weight: "800", style: "normal" },
  ],
  display: "swap",
  variable: "--font-cabinet",
});

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: { default: "TerraLearn", template: "%s · TerraLearn" },
  description: "Log in or create a TerraLearn account for your family, school or organisation.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-NG" className={`${nunito.variable} ${cabinet.variable}`}>
      <body>{children}</body>
    </html>
  );
}
