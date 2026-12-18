import { siteFontVariables } from "@/app/fonts/site-fonts";
import "@/app/globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";

// All fonts live in app/fonts/site-fonts.ts.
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
        siteFontVariables,
      )}
    >
      <body className="min-h-full font-sans">
        {children}
        <Toaster position="top-right" />
      </body>
    </html>
  );
}
