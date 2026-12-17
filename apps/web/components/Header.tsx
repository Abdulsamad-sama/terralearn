"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import { Container } from "@/components/ui/Container";
import type { NavigationData } from "@/lib/repositories/navigation.repository";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/cn";

const DEFAULT_NAVIGATION: NavigationData = {
  headerItems: [
    { label: "How it works", url: "/about" },
    { label: "Explore STEM", url: "/courses" },
    { label: "Pricing", url: "/pricing" },
    { label: "SDG stories", url: "/explore" },
    { label: "For schools", url: "/partners" },
  ],
  cta: { label: "Get started", url: "/get-involved" },
  footerLinks: [],
};

export default function Header({
  settings = { siteName: "TerraLearn", logoUrl: null },
  navigation = DEFAULT_NAVIGATION,
}: {
  settings?: { siteName: string; logoUrl: string | null };
  navigation?: NavigationData;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Accessibility skip-to-content link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-white focus:text-ink focus:ring-2 focus:ring-primary focus:rounded-lg focus:shadow-md"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-50 bg-paper/95 backdrop-blur-md border-b border-line">
        <Container className="py-2.5 flex items-center justify-between gap-6">
          <Link href="/" className="flex items-center" aria-label="TerraLearn home">
            {settings.logoUrl ? (
              <Image
                src={settings.logoUrl}
                alt={settings.siteName}
                width={320}
                height={85}
                className="h-10 md:h-12 w-auto object-contain"
                priority
                crossOrigin="anonymous"
              />
            ) : (
              <Image
                src="/terralearn-logo-transparent.png"
                alt={settings.siteName}
                width={220}
                height={48}
                className="h-9 md:h-10 w-auto object-contain"
                priority
              />
            )}
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden lg:flex gap-7 items-center flex-1 justify-end">
            {navigation.headerItems.map((item) => {
              const isActive = pathname === item.url || pathname.startsWith(`${item.url}/`);
              return (
                <Link
                  key={item.url}
                  href={item.url}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "text-[13px] font-semibold transition-colors min-h-[44px] flex items-center px-1",
                    isActive ? "text-teal font-bold" : "text-ink hover:text-teal"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href={navigation.cta.url}
              className={buttonVariants({
                variant: "default",
                className: "rounded-full bg-teal text-paper hover:bg-ink px-5 py-2.5 font-bold text-sm ml-2 gap-2.5 transition-transform hover:-translate-y-0.5",
              })}
            >
              {navigation.cta.label}
              <span aria-hidden="true" className="text-yellow">↗</span>
            </Link>
          </nav>

          {/* Mobile Navigation */}
          <div className="lg:hidden flex items-center">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger
                render={
                  <button
                    className="p-2.5 -mr-2 text-ink hover:text-primary transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
                    aria-label="Open navigation menu"
                  />
                }
              >
                <Menu size={24} />
              </SheetTrigger>
              <SheetContent side="right" className="bg-paper border-l-line w-75 sm:w-96 p-8 flex flex-col justify-between">
                <div>
                  <SheetTitle className="text-lg font-bold text-ink mb-6">Navigation</SheetTitle>
                  <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
                    {navigation.headerItems.map((item) => {
                      const isActive = pathname === item.url || pathname.startsWith(`${item.url}/`);
                      return (
                        <Link
                          key={item.url}
                          href={item.url}
                          onClick={() => setOpen(false)}
                          aria-current={isActive ? "page" : undefined}
                          className={cn(
                            "text-base font-bold py-3 px-3 rounded-lg transition-colors min-h-[44px] flex items-center",
                            isActive ? "bg-surface text-primary font-black" : "text-ink hover:bg-surface"
                          )}
                        >
                          {item.label}
                        </Link>
                      );
                    })}
                  </nav>
                </div>

                <div className="pt-6 border-t border-line mt-auto">
                  <Link
                    href={navigation.cta.url}
                    onClick={() => setOpen(false)}
                    className={buttonVariants({
                      variant: "default",
                      className: "w-full justify-center rounded-full py-3.5 font-bold text-base min-h-[44px]",
                    })}
                  >
                    {navigation.cta.label}
                  </Link>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </Container>
      </header>
    </>
  );
}
