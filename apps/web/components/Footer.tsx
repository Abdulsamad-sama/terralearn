import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { NewsletterForm } from "@/components/newsletter-form";
import { STAFF_LOGIN } from "@/lib/config/site-nav";
import type { NavigationData } from "@/lib/repositories/navigation.repository";
import type { FooterData } from "@/lib/repositories/footer.repository";

const FALLBACK_NAVIGATION: NavigationData = {
  headerItems: [],
  cta: { label: "Get started", url: "/get-involved" },
  footerLinks: [],
};

const FALLBACK_FOOTER: FooterData = {
  tagline: "Learn it by doing it. Curious minds build a better world.",
  columns: [],
  legalLinks: [
    { label: "Privacy Policy", url: "/privacy" },
    { label: "Terms of Service", url: "/terms" },
  ],
  copyrightText: "© {year} TerraLearn · Made for curious minds, ages 5–15.",
  newsletter: {
    enabled: false,
    heading: "Subscribe to our newsletter",
    description: null,
    buttonLabel: "Subscribe",
  },
  showStaffLogin: true,
};

export default function Footer({
  settings = { siteName: "TerraLearn", supportEmail: null, footerText: null, logoUrl: null, socialLinks: [] },
  navigation = FALLBACK_NAVIGATION,
  footer = FALLBACK_FOOTER,
}: {
  settings?: {
    siteName: string;
    supportEmail: string | null;
    footerText: string | null;
    logoUrl: string | null;
    socialLinks: { label: string; url: string }[];
  };
  navigation?: NavigationData;
  footer?: FooterData;
}) {
  const year = String(new Date().getFullYear());
  const tagline = footer.tagline || settings.footerText || FALLBACK_FOOTER.tagline;
  const copyright = (footer.copyrightText || FALLBACK_FOOTER.copyrightText).replace(/\{year\}/g, year);

  const columns =
    footer.columns.length > 0
      ? footer.columns.slice(0, 4)
      : navigation.footerLinks.length > 0
        ? [{ heading: null, links: navigation.footerLinks.filter((l) => l.url !== "/privacy" && l.url !== "/terms") }]
        : [];

  const legalLinks =
    footer.legalLinks.length > 0
      ? footer.legalLinks
      : navigation.footerLinks.filter((l) => l.url === "/privacy" || l.url === "/terms");

  const finalLegalLinks = legalLinks.length > 0 ? legalLinks : FALLBACK_FOOTER.legalLinks;

  return (
    <footer className="relative bg-ink text-paper mt-16 pt-12 pb-6">
      {/* Fixed in code: Ayo's head peeking out above the footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute -top-20 right-[6%] sm:right-[16%] w-20 h-20 sm:w-28 sm:h-28 overflow-hidden z-10"
      >
        <div className="relative w-full h-40 sm:h-52">
          <Image
            src="/mascots/ayo.png"
            alt=""
            fill
            sizes="(max-width: 680px) 80px, 112px"
            className="object-contain object-top"
          />
        </div>
      </div>

      <Container className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-8 md:gap-12 items-start">
        <div className="max-w-md space-y-4">
          <Link href="/" className="inline-flex items-center" aria-label="TerraLearn home">
            <Image
              src={settings.logoUrl ?? "/terralearn-logo-transparent.png"}
              alt={settings.siteName}
              width={220}
              height={48}
              className="h-9 md:h-10 w-auto object-contain"
            />
          </Link>
          <p className="text-sm text-light-on-dark leading-relaxed">{tagline}</p>
          {settings.supportEmail && (
            <p className="text-xs text-light-on-dark-muted">
              <a href={`mailto:${settings.supportEmail}`} className="hover:text-yellow transition-colors">
                {settings.supportEmail}
              </a>
            </p>
          )}
          {footer.newsletter.enabled && (
            <div className="pt-2">
              <p className="text-sm font-bold text-paper mb-1">{footer.newsletter.heading}</p>
              {footer.newsletter.description && (
                <p className="text-xs text-light-on-dark-muted mb-2.5">{footer.newsletter.description}</p>
              )}
              <NewsletterForm source="footer" buttonLabel={footer.newsletter.buttonLabel} />
            </div>
          )}
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-10 gap-y-6 text-sm text-light-on-dark">
          {columns.map((col, colIdx) => (
            <div key={col.heading ?? `col-${colIdx}`} className="flex flex-col gap-2.5 min-w-[120px]">
              {col.heading && (
                <strong className="text-xs font-extrabold uppercase tracking-wider text-yellow">
                  {col.heading}
                </strong>
              )}
              {col.links.map((item) => (
                <Link key={`${colIdx}-${item.url}-${item.label}`} href={item.url} className="hover:text-yellow transition-colors">
                  {item.label}
                </Link>
              ))}
            </div>
          ))}
          {settings.socialLinks.length > 0 && (
            <div className="flex flex-col gap-2.5 min-w-[120px]">
              <strong className="text-xs font-extrabold uppercase tracking-wider text-yellow">
                Connect
              </strong>
              {settings.socialLinks.map(({ label, url }) => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-yellow transition-colors"
                >
                  {label}
                </a>
              ))}
            </div>
          )}
        </nav>
      </Container>

      <Container className="mt-8 pt-5 border-t border-dark-border flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-light-on-dark-muted">
        <p>{copyright}</p>
        <div className="flex items-center gap-6">
          {finalLegalLinks.map((item) => (
            <Link key={`${item.url}-${item.label}`} href={item.url} className="hover:text-paper transition-colors">
              {item.label}
            </Link>
          ))}
          {footer.showStaffLogin && (
            <Link href={STAFF_LOGIN.href} className="text-xs text-light-on-dark-muted/80 hover:text-paper transition-colors">
              {STAFF_LOGIN.label}
            </Link>
          )}
        </div>
      </Container>
    </footer>
  );
}
