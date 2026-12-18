import { Bricolage_Grotesque, Gelasio, Geist, Nunito } from "next/font/google";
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
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bricolage",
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
        bricolage.variable,
      )}
    >
      <body className="min-h-full font-sans">
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
