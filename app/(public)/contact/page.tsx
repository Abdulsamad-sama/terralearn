import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { constructMetadata } from "@/lib/seo";
import { PageSectionRenderer } from "@/components/blocks/page-section-renderer";
import { env } from "@/lib/env";
import { getPublishedPageBySlug } from "@/lib/repositories/payload-page.repository";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("contact");
  if (!page) return constructMetadata({ title: "Contact", description: "Get in touch with TerraLearn." });
  const title = page.seo?.metaTitle || page.title;
  const description = page.seo?.metaDescription || undefined;
  const shareImage = page.seo?.shareImage;
  const image = typeof shareImage === "object" && shareImage !== null ? shareImage.url ?? undefined : undefined;
  return { ...constructMetadata({ title, description, image }), alternates: { canonical: new URL("/contact", env.NEXT_PUBLIC_SERVER_URL).toString() } };
}

export default async function ContactPage() {
  const cmsPage = await getPublishedPageBySlug("contact");
  if (cmsPage) return <PageSectionRenderer sections={cmsPage.sections} fallbackTitle={cmsPage.title} />;
  return (
    <Container className="py-16 md:py-24 max-w-4xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        <div>
          <h1 className="text-4xl md:text-5xl font-black mb-6 text-ink">Let&apos;s collaborate.</h1>
          <p className="text-xl text-muted leading-relaxed mb-8">
            Are you a school administrator, potential partner, or NGO? We&apos;d love to hear from you. Fill out the form, and a member of our team will get back to you shortly.
          </p>
          <div className="space-y-4">
            <div>
              <h4 className="font-bold text-ink">General Inquiries</h4>
              <a href="mailto:hello@terralearn.org" className="text-green hover:underline">hello@terralearn.org</a>
            </div>
          </div>
        </div>
        
        <div className="bg-paper p-8 rounded-2xl border border-line shadow-sm">
          <h2 className="text-2xl font-bold text-ink mb-6">Connect With Us</h2>
          <p className="text-muted mb-8">
            Follow us on social media to stay updated with our latest stories, programs, and environmental education initiatives.
          </p>
          
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-2">
            {/* Facebook */}
            <a href="https://www.facebook.com/Terralearnhub/" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-3 p-4 rounded-xl hover:bg-gray-50 transition-colors group">
              <svg fill="#1877F2" viewBox="0 0 24 24" className="w-12 h-12 transform group-hover:scale-110 transition-transform">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
              <span className="font-medium text-ink">Facebook</span>
            </a>

            {/* Instagram */}
            <a href="https://www.instagram.com/terralearnhub/" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-3 p-4 rounded-xl hover:bg-gray-50 transition-colors group">
              <svg width="48" height="48" viewBox="0 0 24 24" className="w-12 h-12 transform group-hover:scale-110 transition-transform">
                <defs>
                  <linearGradient id="ig-grad" x1="2" y1="2" x2="22" y2="22">
                    <stop offset="0%" stopColor="#f9ce34"/>
                    <stop offset="50%" stopColor="#ee2a7b"/>
                    <stop offset="100%" stopColor="#6228d7"/>
                  </linearGradient>
                </defs>
                <rect x="2" y="2" width="20" height="20" rx="5" fill="url(#ig-grad)" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" stroke="white" strokeWidth="2" fill="none" />
                <circle cx="17.5" cy="6.5" r="1.5" fill="white" />
                <rect x="2" y="2" width="20" height="20" rx="5" stroke="white" strokeWidth="2" fill="none" />
              </svg>
              <span className="font-medium text-ink">Instagram</span>
            </a>

            {/* TikTok */}
            <a href="https://www.tiktok.com/@terralearn__" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-3 p-4 rounded-xl hover:bg-gray-50 transition-colors group">
              <svg fill="#000000" viewBox="0 0 24 24" className="w-12 h-12 transform group-hover:scale-110 transition-transform">
                <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 2.78-1.15 5.54-3.33 7.65-2.22 2.15-5.34 3.22-8.5 2.65-3.34-.58-6.16-2.91-7.23-6.19-1.07-3.23-.33-6.9 2.05-9.39 2.37-2.45 5.9-3.4 9.17-2.61v4.13c-1.74-.29-3.62.1-4.99 1.25-1.35 1.11-2.07 2.87-1.89 4.63.18 1.71 1.34 3.2 2.94 3.84 1.63.66 3.59.45 5.04-.57 1.35-1.02 2.09-2.73 2.08-4.47.02-4.52.01-9.04.01-13.56.02-.04.04-.08.05-.12z"/>
              </svg>
              <span className="font-medium text-ink">TikTok</span>
            </a>

            {/* YouTube */}
            <a href="https://www.youtube.com/@terralearnhub" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-3 p-4 rounded-xl hover:bg-gray-50 transition-colors group">
              <svg fill="#FF0000" viewBox="0 0 24 24" className="w-12 h-12 transform group-hover:scale-110 transition-transform">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
              <span className="font-medium text-ink">YouTube</span>
            </a>

            {/* LinkedIn */}
            <a href="https://www.linkedin.com/company/terra-learn/" target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-3 p-4 rounded-xl hover:bg-gray-50 transition-colors group">
              <svg fill="#0A66C2" viewBox="0 0 24 24" className="w-12 h-12 transform group-hover:scale-110 transition-transform">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
              <span className="font-medium text-ink">LinkedIn</span>
            </a>
          </div>
        </div>
      </div>
    </Container>
  );
}
