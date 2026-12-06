import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { NewsletterForm } from "@/components/newsletter-form";
import { STAFF_LOGIN } from "@/lib/config/site-nav";
import type { NavigationData } from "@/lib/repositories/navigation.repository";

const DEFAULT_NAVIGATION: NavigationData = {
  headerItems: [],
  cta: { label: "Get involved", url: "/get-involved" },
  footerLinks: [],
};

export default function Footer({
  settings = { siteName: "TerraLearn", supportEmail: null, footerText: null, logoUrl: null, socialLinks: [] },
  navigation = DEFAULT_NAVIGATION,
}: {
  settings?: {
    siteName: string;
    supportEmail: string | null;
    footerText: string | null;
    logoUrl: string | null;
    socialLinks: { label: string; url: string }[];
  };
  navigation?: NavigationData;
}) {
  const legalLinks = navigation.footerLinks.filter((item) => item.url === "/privacy" || item.url === "/terms");

  return (
    <footer className="py-12 border-t border-line text-muted bg-white mt-12">
      <Container className="flex flex-col lg:flex-row justify-between gap-10">
        <div className="max-w-md">
          <Link href="/" className="flex items-center mb-4" aria-label="TerraLearn home">
            <Image src={settings.logoUrl ?? "/assets/logo.png"} alt={settings.siteName} width={320} height={85} className="h-10 md:h-12 w-auto" />
          </Link>
          <p className="text-sm mb-6">{settings.footerText || "Environmental and developmental education through storytelling."}</p>
          <div className="mb-4">
            <p className="text-sm font-bold text-ink mb-2">Subscribe to our newsletter</p>
            <NewsletterForm source="footer" />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-10 md:gap-16">
          <div className="flex flex-col gap-3">
            <strong className="text-ink font-bold">Platform</strong>
            {navigation.headerItems.map((item) => (
              <Link key={item.url} href={item.url} className="text-sm hover:text-primary transition-colors">
                {item.label}
              </Link>
            ))}
          </div>
          <div className="flex flex-col gap-3">
            <strong className="text-ink font-bold">Get Involved</strong>
            <Link href={navigation.cta.url} className="text-sm hover:text-primary transition-colors">
              {navigation.cta.label}
            </Link>
            <Link href="/contact" className="text-sm hover:text-primary transition-colors">
              Contact
            </Link>
            {settings.supportEmail && (
              <a href={`mailto:${settings.supportEmail}`} className="text-sm hover:text-primary transition-colors">
                Support
              </a>
            )}
          </div>
          <div className="flex flex-col gap-3">
            <strong className="text-ink font-bold">Connect</strong>
            {settings.socialLinks.map(({ label, url }) => (
              <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="text-sm hover:text-primary transition-colors">
                {label}
              </a>
            ))}
          </div>
        </div>
      </Container>
      <Container className="mt-12 pt-6 border-t border-line flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
        <p>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
        <div className="flex items-center gap-6">
          {legalLinks.length > 0 ? (
            legalLinks.map((item) => (
              <Link key={item.url} href={item.url} className="hover:text-primary transition-colors">
                {item.label}
              </Link>
            ))
          ) : (
            <>
              <Link href="/privacy" className="hover:text-primary transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-primary transition-colors">
                Terms of Service
              </Link>
            </>
          )}
          <Link href={STAFF_LOGIN.href} className="text-xs text-muted/70 hover:text-ink transition-colors">
            {STAFF_LOGIN.label}
          </Link>
        </div>
      </Container>
    </footer>
  );
}
