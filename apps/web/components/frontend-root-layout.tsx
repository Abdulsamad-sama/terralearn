import localFont from "next/font/local";
import { Gelasio, Geist, Nunito, Sora } from "next/font/google";
import "@/app/globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const gelasio = Gelasio({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-gelasio",
});

// Fonts for the Figma homepage design (components/pages/*).
const nunito = Nunito({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "600", "700", "800", "900"],
  variable: "--font-nunito",
});
// Homepage headline, moving words and section heading: Cabinet Grotesk
// (Fontshare, ITF Free Font License), served from this site. It replaced
// Bricolage Grotesque on 2026-12-18.
const cabinet = localFont({
  src: [
    { path: "../app/fonts/CabinetGrotesk-Bold.woff2", weight: "700", style: "normal" },
    { path: "../app/fonts/CabinetGrotesk-Extrabold.woff2", weight: "800", style: "normal" },
  ],
  display: "swap",
  variable: "--font-cabinet",
});
// Page titles on inner pages (e.g. About Us), Sora ExtraBold.
const sora = Sora({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sora",
});

type Props = Readonly<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}>;

export function FrontendRootLayout({ children, style }: Props) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      style={style}
      className={cn(
        "h-full",
        "antialiased",
        "scroll-smooth",
        "font-sans",
        geist.variable,
        gelasio.variable,
        nunito.variable,
        cabinet.variable,
        sora.variable,
      )}
    >
      <body className="min-h-full font-sans">
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
