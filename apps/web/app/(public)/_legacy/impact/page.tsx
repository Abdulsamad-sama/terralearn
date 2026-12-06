// LEGACY-REMOVED(phase7): archived outside the routable tree; public Impact is served from the CMS slug reader.
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { constructMetadata } from "@/lib/seo";
import { SectionHeader } from "@/components/section-header";
import Link from "next/link";
import { PageSectionRenderer } from "@/components/blocks/page-section-renderer";
import { env } from "@/lib/env";
import { getPublishedPageBySlug } from "@/lib/repositories/payload-page.repository";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("impact");
  if (!page) return constructMetadata({ title: "Impact", description: "How TerraLearn is making a difference through storytelling and education." });
  const title = page.seo?.metaTitle || page.title;
  const description = page.seo?.metaDescription || undefined;
  const shareImage = page.seo?.shareImage;
  const image = typeof shareImage === "object" && shareImage !== null ? shareImage.url ?? undefined : undefined;
  return { ...constructMetadata({ title, description, image }), alternates: { canonical: new URL("/impact", env.NEXT_PUBLIC_SERVER_URL).toString() } };
}

export default async function ImpactPage() {
  const cmsPage = await getPublishedPageBySlug("impact");
  if (cmsPage) return <PageSectionRenderer sections={cmsPage.sections} fallbackTitle={cmsPage.title} />;
  return (
    <main>
      <section className="bg-ink text-white py-16 md:py-24">
        <Container className="max-w-4xl">
          <h1 className="text-4xl md:text-6xl font-black mb-8 leading-tight">
            Measuring what matters.
          </h1>
          <p className="text-xl md:text-2xl text-[#d5e5de] leading-relaxed mb-8 max-w-2xl">
            TerraLearn&apos;s mission is to make environmental and developmental education engaging, accessible, and relevant to young people across Africa.
          </p>
          <div className="h-1 w-20 bg-green rounded-full" />
        </Container>
      </section>

      <section className="py-16 md:py-24">
        <Container>
          <SectionHeader
            title="Our Vision for Impact"
            description="We are building a platform that transforms how young people engage with the world&apos;s most important challenges."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-12">
            <div>
              <div className="w-16 h-16 bg-[#dceadf] text-green rounded-2xl flex items-center justify-center mb-6">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
              </div>
              <h3 className="text-2xl font-bold mb-4">Empowering the Next Generation</h3>
              <p className="text-muted leading-relaxed">
                By contextualizing global environmental and developmental issues through African stories, we empower young people to see themselves as agents of change in their communities.
              </p>
            </div>
            <div>
              <div className="w-16 h-16 bg-[#dceadf] text-green rounded-2xl flex items-center justify-center mb-6">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              </div>
              <h3 className="text-2xl font-bold mb-4">Reaching Communities</h3>
              <p className="text-muted leading-relaxed">
                We are actively working to partner with schools, libraries, and organizations to bring our content to as many young minds as possible, starting in Nigeria and expanding across the continent.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-16 md:py-24 bg-paper">
        <Container className="max-w-4xl text-center">
          <h2 className="text-3xl md:text-5xl font-black mb-6">Join us on this journey.</h2>
          <p className="text-xl text-muted mb-10 max-w-2xl mx-auto">
            We are just getting started. If you share our vision for engaging, culturally relevant education, there are many ways to get involved.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/partners" className="inline-flex px-8 py-4 rounded-full font-extrabold bg-ink text-white hover:bg-ink/90 transition-colors">
              Partner with us
            </Link>
            <Link href="/get-involved" className="inline-flex px-8 py-4 rounded-full font-extrabold bg-white border border-line text-ink hover:bg-gray-50 transition-colors">
              Get Involved
            </Link>
          </div>
        </Container>
      </section>
    </main>
  );
}
