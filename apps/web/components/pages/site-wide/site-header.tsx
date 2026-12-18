"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { tactileButton } from "@/components/pages/site-wide/button-styles";
import { cn } from "@/lib/cn";
import type { NavigationData, NavigationItem } from "@/lib/repositories/navigation.repository";

/**
 * SITE-WIDE › Header (Figma design, Dec 2026).
 * Menu links and the button come from /admin → Navigation.
 * Replaces components/Header.tsx, which is kept unchanged as a backup.
 */
export function SiteHeader({
  settings,
  navigation,
}: {
  settings: { siteName: string; logoUrl: string | null };
  navigation: NavigationData;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (item: NavigationItem) =>
    item.url === "/" ? pathname === "/" : pathname === item.url || pathname.startsWith(`${item.url}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-tl-line/70 bg-white/95 font-rounded backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-6 md:px-10">
        <Link href="/" aria-label={`${settings.siteName} home`} className="shrink-0">
          <Image
            src={settings.logoUrl ?? "/terralearn-logo-transparent.png"}
            alt={settings.siteName}
            width={159}
            height={38}
            priority
            className="h-9 w-auto object-contain"
          />
        </Link>

        <nav aria-label="Main navigation" className="hidden lg:block">
          <ul className="flex items-center gap-1.5">
            {navigation.headerItems.map((item) => (
              <li key={item.url}>
                <Link
                  href={item.url}
                  aria-current={isActive(item) ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-lg px-3.5 text-sm font-bold transition-colors",
                    "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/40",
                    isActive(item) ? "bg-tl-blue-tint text-tl-blue-text" : "text-tl-ink-2 hover:bg-tl-cream/60 hover:text-tl-ink",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <Link href={navigation.cta.url} className={cn(tactileButton({ size: "sm" }), "hidden lg:inline-flex")}>
          {navigation.cta.label}
        </Link>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={
              <button
                type="button"
                aria-label="Open menu"
                className="grid size-11 place-items-center rounded-lg text-tl-ink transition-colors hover:bg-tl-cream/60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-tl-blue/40 lg:hidden"
              />
            }
          >
            <Menu aria-hidden="true" className="size-6" />
          </SheetTrigger>
          <SheetContent side="right" className="flex w-80 flex-col justify-between bg-white p-8 font-rounded">
            <div>
              <SheetTitle className="text-tl-eyebrow text-tl-ink-3">Menu</SheetTitle>
              <nav aria-label="Mobile navigation" className="mt-6">
                <ul className="flex flex-col gap-1">
                  {navigation.headerItems.map((item) => (
                    <li key={item.url}>
                      <Link
                        href={item.url}
                        onClick={() => setOpen(false)}
                        aria-current={isActive(item) ? "page" : undefined}
                        className={cn(
                          "flex min-h-12 items-center rounded-lg px-3 text-lg font-extrabold",
                          isActive(item) ? "bg-tl-blue-tint text-tl-blue-text" : "text-tl-ink hover:bg-tl-cream/60",
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
            <Link
              href={navigation.cta.url}
              onClick={() => setOpen(false)}
              className={cn(tactileButton({ size: "lg" }), "w-full")}
            >
              {navigation.cta.label}
            </Link>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
