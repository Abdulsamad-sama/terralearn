import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Container } from "@/components/ui/Container"
import { NewsletterForm } from "@/components/newsletter-form"

export default function Footer({ settings = { siteName: "TerraLearn", supportEmail: null } }: { settings?: { siteName: string; supportEmail: string | null } }) {
  return (
    <footer className="py-12 border-t border-line text-muted bg-white mt-12">
      <Container className="flex flex-col lg:flex-row justify-between gap-10">
        <div className="max-w-md">
          <Link href="/" className="flex items-center mb-4">
            <Image src="/logo-transparent.png" alt="TerraLearn" width={320} height={85} className="h-16 md:h-20 w-auto" />
          </Link>
          <p className="text-sm mb-6">Environmental and developmental education through storytelling.</p>
          <div className="mb-4">
            <p className="text-sm font-bold text-ink mb-2">Subscribe to our newsletter</p>
            <NewsletterForm source="footer" />
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-10 md:gap-16">
          <div className="flex flex-col gap-3">
            <strong className="text-ink font-bold">Platform</strong>
            <Link href="/explore" className="text-sm hover:text-green transition-colors">Explore</Link>
            <Link href="/courses" className="text-sm hover:text-green transition-colors">Courses</Link>
            <Link href="/about" className="text-sm hover:text-green transition-colors">About</Link>
            <Link href="/impact" className="text-sm hover:text-green transition-colors">Impact</Link>
          </div>
          <div className="flex flex-col gap-3">
            <strong className="text-ink font-bold">Get Involved</strong>
            <Link href="/partners" className="text-sm hover:text-green transition-colors">Schools & Partners</Link>
            <Link href="/get-involved" className="text-sm hover:text-green transition-colors">Get Involved</Link>
            <Link href="/contact" className="text-sm hover:text-green transition-colors">Contact</Link>
            {settings.supportEmail && (
              <a href={`mailto:${settings.supportEmail}`} className="text-sm hover:text-green transition-colors">Support</a>
            )}
          </div>
          <div className="flex flex-col gap-3">
            <strong className="text-ink font-bold">Connect</strong>
            <a href="https://www.facebook.com/Terralearnhub/" target="_blank" rel="noopener noreferrer" className="text-sm hover:text-green transition-colors">Facebook</a>
            <a href="https://www.instagram.com/terralearnhub/" target="_blank" rel="noopener noreferrer" className="text-sm hover:text-green transition-colors">Instagram</a>
            <a href="https://www.tiktok.com/@terralearn__" target="_blank" rel="noopener noreferrer" className="text-sm hover:text-green transition-colors">TikTok</a>
            <a href="https://www.youtube.com/@terralearnhub" target="_blank" rel="noopener noreferrer" className="text-sm hover:text-green transition-colors">YouTube</a>
            <a href="https://www.linkedin.com/company/terra-learn/" target="_blank" rel="noopener noreferrer" className="text-sm hover:text-green transition-colors">LinkedIn</a>
          </div>
        </div>
      </Container>
      <Container className="mt-12 pt-6 border-t border-line flex flex-col sm:flex-row justify-between gap-4 text-xs">
        <p>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
        <div className="flex gap-4">
          <Link href="/privacy" className="hover:text-green transition-colors">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-green transition-colors">Terms of Service</Link>
        </div>
      </Container>
    </footer>
  )
}