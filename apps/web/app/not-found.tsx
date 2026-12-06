import Link from "next/link";
import { Inter, Geist } from "next/font/google";
import { cn } from "@/lib/utils";
import "@/app/globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Container } from "@/components/ui/Container";

// Fonts — must be defined here since there is no root app/layout.tsx;
// each route group (public, payload) provides its own <html><body>.
const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata = {
  title: "Page not found | TerraLearn",
  description: "Sorry, we couldn't find the page you're looking for.",
  robots: "noindex",
};

export default function NotFound() {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={cn(
        "h-full antialiased scroll-smooth",
        inter.variable,
        "font-sans",
        geist.variable,
      )}
    >
      <body className="min-h-full font-sans flex flex-col bg-paper">
        <Header />
        <main className="flex-1 grid place-items-center py-24">
          <Container className="text-center max-w-lg">
            <div className="w-20 h-20 bg-green/10 text-green rounded-full flex items-center justify-center mx-auto mb-6 text-3xl font-black">
              404
            </div>
            <h1 className="text-4xl font-bold mb-4 text-ink">Page not found</h1>
            <p className="text-muted mb-8 text-lg leading-relaxed">
              Sorry, we couldn&apos;t find the page you&apos;re looking for.
              It might have been moved or doesn&apos;t exist.
            </p>
            <Link
              href="/"
              className="inline-flex px-6 py-3.5 rounded-full font-extrabold bg-green text-white hover:bg-green/90 transition-colors"
            >
              Return to home
            </Link>
          </Container>
        </main>
        <Footer />
      </body>
    </html>
  );
}
