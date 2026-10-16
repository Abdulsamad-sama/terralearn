import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { constructMetadata } from "@/lib/seo";
import { SectionHeader } from "@/components/section-header";
import { PageSectionRenderer } from "@/components/blocks/page-section-renderer";
import { env } from "@/lib/env";
import { getPublishedPageBySlug } from "@/lib/repositories/payload-page.repository";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageBySlug("partners");
  if (!page) return constructMetadata({ title: "Schools & Partners", description: "Collaborate with TerraLearn as a school or partner organization." });
  const title = page.seo?.metaTitle || page.title;
  const description = page.seo?.metaDescription || undefined;
  const shareImage = page.seo?.shareImage;
  const image = typeof shareImage === "object" && shareImage !== null ? shareImage.url ?? undefined : undefined;
  return { ...constructMetadata({ title, description, image }), alternates: { canonical: new URL("/partners", env.NEXT_PUBLIC_SERVER_URL).toString() } };
}

export default async function PartnersPage() {
  const cmsPage = await getPublishedPageBySlug("partners");
  if (cmsPage) return <PageSectionRenderer sections={cmsPage.sections} fallbackTitle={cmsPage.title} />;
  return (
    <main>
      <section className="bg-paper py-16 md:py-24 border-b border-line">
        <Container className="max-w-4xl">
          <h1 className="text-4xl md:text-6xl font-black mb-6 text-ink leading-tight">
            Bring TerraLearn into<br />your community.
          </h1>
          <p className="text-xl md:text-2xl text-muted leading-relaxed mb-8 max-w-2xl">
            We are actively looking for schools, libraries, NGOs, and public institutions to partner with us as we expand our educational programs.
          </p>
          <a href="mailto:hello@terralearn.org" className="inline-flex px-8 py-4 rounded-full font-extrabold bg-green text-white hover:bg-green/90 transition-colors">
            Start a conversation
          </a>
        </Container>
      </section>

      <section className="py-16 md:py-24">
        <Container>
          <SectionHeader
            title="Partnership Opportunities"
            description="There are several ways organizations can collaborate with TerraLearn."
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-card border border-line rounded-[24px] p-8 md:p-10">
              <h3 className="text-2xl font-bold mb-4">Schools & Educators</h3>
              <p className="text-muted leading-relaxed mb-6">
                Integrate our visual stories and upcoming courses into your curriculum. We provide content that aligns with both local realities and global themes.
              </p>
              <ul className="space-y-3 mb-8 text-ink font-medium">
                <li className="flex items-start gap-3">
                  <span className="text-green font-bold">✓</span> Access to expanding content library
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-green font-bold">✓</span> Early access to new courses
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-green font-bold">✓</span> Educator support and guides
                </li>
              </ul>
            </div>
            
            <div className="bg-card border border-line rounded-[24px] p-8 md:p-10">
              <h3 className="text-2xl font-bold mb-4">NGOs & Foundations</h3>
              <p className="text-muted leading-relaxed mb-6">
                Partner with us to co-create content, fund specific educational initiatives, or distribute TerraLearn&apos;s resources to underserved communities.
              </p>
              <ul className="space-y-3 mb-8 text-ink font-medium">
                <li className="flex items-start gap-3">
                  <span className="text-green font-bold">✓</span> Content co-creation opportunities
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-green font-bold">✓</span> Impact tracking and reporting
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-green font-bold">✓</span> Community distribution programs
                </li>
              </ul>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-16 md:py-24 bg-ink text-white">
        <Container className="max-w-3xl text-center">
          <h2 className="text-3xl md:text-5xl font-black mb-6">Ready to collaborate?</h2>
          <p className="text-xl text-[#d5e5de] mb-10 max-w-2xl mx-auto">
            Whether you want to use our content, help us create new stories, or support our mission, we&apos;d love to hear from you.
          </p>
          <a href="mailto:hello@terralearn.org" className="inline-flex px-8 py-4 rounded-full font-extrabold bg-white text-ink hover:bg-gray-100 transition-colors">
            Contact our partnerships team
          </a>
        </Container>
      </section>
    </main>
  );
}
