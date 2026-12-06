import { Inter, Geist } from "next/font/google";
import "@/app/globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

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
      className={cn("h-full", "antialiased", "scroll-smooth", inter.variable, "font-sans", geist.variable)}
    >
      <body className="min-h-full font-sans">
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}