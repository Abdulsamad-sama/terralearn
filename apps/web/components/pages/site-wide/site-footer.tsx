import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { NewsletterForm } from "@/components/newsletter-form";
import { STAFF_LOGIN } from "@/lib/config/site-nav";
import type { FooterData } from "@/lib/repositories/footer.repository";

/**
 * SITE-WIDE › Footer (Figma design, Dec 2026).
 * Everything here comes from /admin → Footer, including the "Follow"
 * (social media) column. Replaces components/Footer.tsx, which is kept
 * unchanged as a backup.
 */
export function SiteFooter({
  settings,
  footer,
}: {
  settings: { siteName: string; logoUrl: string | null };
  footer: FooterData;
}) {
  const copyright = footer.copyrightText.replace(/\{year\}/g, String(new Date().getFullYear()));
  const columns = footer.columns;

  return (
    <footer className="border-t border-tl-line bg-white font-rounded text-tl-ink-2">
      <div className="mx-auto max-w-6xl px-6 pt-16 pb-8 md:px-10">
        <div className="grid gap-12 md:grid-cols-3 md:gap-16">
          <div className="max-w-xs space-y-4">
            <Link href="/" aria-label={`${settings.siteName} home`} className="inline-block">
              <Image
                src={settings.logoUrl ?? "/terralearn-logo-transparent.png"}
                alt={settings.siteName}
                width={151}
                height={36}
                className="h-9 w-auto object-contain"
              />
            </Link>
            {footer.tagline && <p className="text-sm leading-relaxed">{footer.tagline}</p>}
            {footer.newsletter.enabled && (
              <div className="pt-2">
                <p className="text-sm font-extrabold text-tl-ink">{footer.newsletter.heading}</p>
                {footer.newsletter.description && <p className="mt-1 text-sm">{footer.newsletter.description}</p>}
                <div className="mt-3">
                  <NewsletterForm source="footer" buttonLabel={footer.newsletter.buttonLabel} />
                </div>
              </div>
            )}
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-4 md:col-span-2">
            {columns.map((column, index) => (
              <FooterColumn key={column.heading ?? `column-${index}`} heading={column.heading}>
                {column.links.map((link) => (
                  <li key={`${link.url}-${link.label}`}>
                    <Link href={link.url} className="text-sm hover:text-tl-blue-text">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </FooterColumn>
            ))}
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-tl-line pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>{copyright}</p>
          <ul className="flex flex-wrap items-center gap-5">
            {footer.legalLinks.map((link) => (
              <li key={`${link.url}-${link.label}`}>
                <Link href={link.url} className="hover:text-tl-ink">
                  {link.label}
                </Link>
              </li>
            ))}
            {footer.showStaffLogin && (
              <li>
                <Link href={STAFF_LOGIN.href} className="text-tl-ink-3 hover:text-tl-ink">
                  {STAFF_LOGIN.label}
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ heading, children }: { heading: string | null; children: ReactNode }) {
  return (
    <div className="min-w-36">
      {heading && <p className="mb-3 text-sm font-extrabold text-tl-ink">{heading}</p>}
      <ul className="space-y-2.5">{children}</ul>
    </div>
  );
}
